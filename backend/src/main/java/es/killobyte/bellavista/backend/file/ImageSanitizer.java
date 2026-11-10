package es.killobyte.bellavista.backend.file;

import es.killobyte.bellavista.backend.common.BadRequestException;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.ImageOutputStream;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;

final class ImageSanitizer {
    private static final int MAX_SIDE = 1600;
    private static final long MAX_PIXELS = 50_000_000L;

    private ImageSanitizer() {
    }

    static byte[] sanitize(byte[] data, String mimeType) {
        return switch (mimeType) {
            case "image/jpeg" -> reencode(data, "jpeg", jpegOrientation(data));
            case "image/png" -> reencode(data, "png", 1);
            case "image/webp" -> stripWebpMetadata(data);
            default -> data;
        };
    }

    private static byte[] reencode(byte[] data, String format, int orientation) {
        BufferedImage source = read(data);
        int w = source.getWidth();
        int h = source.getHeight();
        boolean swap = orientation >= 5;
        int outW = swap ? h : w;
        int outH = swap ? w : h;
        double scale = Math.min(1.0, (double) MAX_SIDE / Math.max(outW, outH));
        BufferedImage target = new BufferedImage(
                Math.max(1, (int) Math.round(outW * scale)),
                Math.max(1, (int) Math.round(outH * scale)),
                format.equals("png") ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB);
        Graphics2D g = target.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            AffineTransform transform = AffineTransform.getScaleInstance(scale, scale);
            transform.concatenate(orient(orientation, w, h));
            g.drawImage(source, transform, null);
        } finally {
            g.dispose();
        }
        return write(target, format);
    }

    private static AffineTransform orient(int orientation, int w, int h) {
        return switch (orientation) {
            case 2 -> new AffineTransform(-1, 0, 0, 1, w, 0);
            case 3 -> new AffineTransform(-1, 0, 0, -1, w, h);
            case 4 -> new AffineTransform(1, 0, 0, -1, 0, h);
            case 5 -> new AffineTransform(0, 1, 1, 0, 0, 0);
            case 6 -> new AffineTransform(0, 1, -1, 0, h, 0);
            case 7 -> new AffineTransform(0, -1, -1, 0, h, w);
            case 8 -> new AffineTransform(0, -1, 1, 0, 0, w);
            default -> new AffineTransform();
        };
    }

    private static BufferedImage read(byte[] data) {
        try (ImageInputStream in = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(in);
            if (!readers.hasNext()) throw unreadable();
            ImageReader reader = readers.next();
            try {
                reader.setInput(in, true, true);
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new BadRequestException("La imagen es demasiado grande");
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw unreadable();
        }
    }

    private static byte[] write(BufferedImage image, String format) {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        ImageWriter writer = ImageIO.getImageWritersByFormatName(format).next();
        try (ImageOutputStream out = ImageIO.createImageOutputStream(bytes)) {
            ImageWriteParam param = writer.getDefaultWriteParam();
            if (format.equals("jpeg")) {
                param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                param.setCompressionQuality(0.85f);
            }
            writer.setOutput(out);
            writer.write(null, new IIOImage(image, null, null), param);
        } catch (IOException e) {
            throw unreadable();
        } finally {
            writer.dispose();
        }
        return bytes.toByteArray();
    }

    private static BadRequestException unreadable() {
        return new BadRequestException("No se puede leer la imagen");
    }

    static int jpegOrientation(byte[] d) {
        if (d.length < 4 || (d[0] & 0xFF) != 0xFF || (d[1] & 0xFF) != 0xD8) return 1;
        int i = 2;
        while (i + 4 <= d.length) {
            if ((d[i] & 0xFF) != 0xFF) return 1;
            int marker = d[i + 1] & 0xFF;
            if (marker == 0xFF) {
                i++;
                continue;
            }
            if (marker == 0xDA || marker == 0xD9) return 1;
            if (marker == 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
                i += 2;
                continue;
            }
            int length = u16(d, i + 2, false);
            int end = i + 2 + length;
            if (length < 2 || end > d.length) return 1;
            if (marker == 0xE1 && length >= 16 && ascii(d, i + 4, "Exif\0\0")) {
                return tiffOrientation(d, i + 10, end);
            }
            i = end;
        }
        return 1;
    }

    private static int tiffOrientation(byte[] d, int start, int end) {
        if (start + 8 > end) return 1;
        boolean little;
        if (ascii(d, start, "II")) little = true;
        else if (ascii(d, start, "MM")) little = false;
        else return 1;
        long offset = u32(d, start + 4, little);
        if (offset < 8 || start + offset + 2 > end) return 1;
        int ifd = (int) (start + offset);
        int count = u16(d, ifd, little);
        for (int k = 0; k < count; k++) {
            int entry = ifd + 2 + k * 12;
            if (entry + 12 > end) return 1;
            if (u16(d, entry, little) == 0x0112) {
                int value = u16(d, entry + 8, little);
                return value >= 1 && value <= 8 ? value : 1;
            }
        }
        return 1;
    }

    private static byte[] stripWebpMetadata(byte[] d) {
        if (d.length < 12 || !ascii(d, 0, "RIFF") || !ascii(d, 8, "WEBP")) throw unreadable();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(d, 0, 12);
        int i = 12;
        while (i + 8 <= d.length) {
            String fourcc = new String(d, i, 4, StandardCharsets.US_ASCII);
            long size = u32(d, i + 4, true);
            long chunk = 8 + size + (size & 1);
            if (i + 8 + size > d.length) throw unreadable();
            if (i + chunk > d.length) chunk = 8 + size;
            if (!fourcc.equals("EXIF") && !fourcc.equals("XMP ")) {
                out.write(d, i, (int) chunk);
            }
            i += (int) chunk;
        }
        byte[] result = out.toByteArray();
        if (result.length > 20 && ascii(result, 12, "VP8X")) {
            result[20] &= (byte) ~0x0C;
        }
        long riff = result.length - 8L;
        result[4] = (byte) riff;
        result[5] = (byte) (riff >> 8);
        result[6] = (byte) (riff >> 16);
        result[7] = (byte) (riff >> 24);
        return result;
    }

    private static boolean ascii(byte[] d, int at, String text) {
        if (at + text.length() > d.length) return false;
        for (int k = 0; k < text.length(); k++) {
            if (d[at + k] != (byte) text.charAt(k)) return false;
        }
        return true;
    }

    private static int u16(byte[] d, int at, boolean little) {
        int a = d[at] & 0xFF;
        int b = d[at + 1] & 0xFF;
        return little ? a | (b << 8) : (a << 8) | b;
    }

    private static long u32(byte[] d, int at, boolean little) {
        long a = d[at] & 0xFF;
        long b = d[at + 1] & 0xFF;
        long c = d[at + 2] & 0xFF;
        long e = d[at + 3] & 0xFF;
        return little ? a | (b << 8) | (c << 16) | (e << 24) : (a << 24) | (b << 16) | (c << 8) | e;
    }
}
