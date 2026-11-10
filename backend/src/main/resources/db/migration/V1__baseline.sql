CREATE SCHEMA IF NOT EXISTS bellavista;

CREATE TYPE bellavista.account_type AS ENUM ('PERSON', 'PUBLIC', 'ASSOCIATION', 'BUSINESS', 'BAR', 'CLUB', 'BROTHERHOOD');
CREATE TYPE bellavista.event_repeat AS ENUM ('WEEKLY', 'BIWEEKLY', 'MONTHLY');
CREATE TYPE bellavista.member_role AS ENUM ('OWNER', 'EDITOR');
CREATE TYPE bellavista.user_role AS ENUM ('USER', 'ADMIN');
CREATE TYPE bellavista.place_type AS ENUM ('PUBLIC', 'CULTURE', 'BUSINESS', 'PARK');
CREATE TYPE bellavista.post_type AS ENUM ('NORMAL', 'ISSUE', 'PROPOSAL', 'LOST', 'SELF_PROMOTION');
CREATE TYPE bellavista.issue_status AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED');
CREATE TYPE bellavista.report_target AS ENUM ('POST', 'COMMENT', 'EVENT', 'ACCOUNT');
CREATE TYPE bellavista.report_reason AS ENUM ('SPAM', 'OFFENSIVE', 'PERSONAL_DATA', 'ILLEGAL', 'OTHER');
CREATE TYPE bellavista.report_status AS ENUM ('OPEN', 'RESOLVED', 'DISMISSED');

CREATE TABLE bellavista.places(
    place_id UUID DEFAULT uuidv7() PRIMARY KEY,
    slug VARCHAR(50) NOT NULL UNIQUE,
    type bellavista.place_type NOT NULL,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255) DEFAULT NULL,
    description VARCHAR(500) DEFAULT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lon DOUBLE PRECISION NOT NULL,
    CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9_]+$'),
    CONSTRAINT lat_range CHECK (lat BETWEEN -90 AND 90),
    CONSTRAINT lon_range CHECK (lon BETWEEN -180 AND 180)
);

CREATE TABLE bellavista.accounts(
    account_id UUID DEFAULT uuidv7() PRIMARY KEY,
    type bellavista.account_type NOT NULL DEFAULT 'PERSON',
    name VARCHAR(255) NOT NULL,
    avatar_file_id UUID DEFAULT NULL,
    biography VARCHAR(500) DEFAULT NULL,
    place_id UUID DEFAULT NULL,
    verified_at TIMESTAMPTZ DEFAULT NULL,
    suspended_until TIMESTAMPTZ DEFAULT NULL,
    suspension_reason VARCHAR(500) DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (place_id) REFERENCES bellavista.places(place_id) ON DELETE SET NULL
);

CREATE TABLE bellavista.users(
    user_id UUID DEFAULT uuidv7() PRIMARY KEY,
    account_id UUID NOT NULL UNIQUE,
    google_subject VARCHAR(255) DEFAULT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    role bellavista.user_role NOT NULL DEFAULT 'USER',
    user_preferences JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    CONSTRAINT email_format CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE bellavista.login_links(
    token_hash VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bellavista.account_members(
    account_id UUID NOT NULL,
    user_id UUID NOT NULL,
    role bellavista.member_role NOT NULL DEFAULT 'EDITOR',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (account_id, user_id),
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES bellavista.users(user_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.files(
    file_id UUID DEFAULT uuidv7() PRIMARY KEY,
    uploaded_by UUID DEFAULT NULL,
    name VARCHAR(255) NOT NULL,
    path TEXT NOT NULL,
    size_bytes INT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES bellavista.users(user_id) ON DELETE SET NULL,
    CONSTRAINT size_positive CHECK (size_bytes > 0)
);

ALTER TABLE bellavista.accounts
    ADD FOREIGN KEY (avatar_file_id) REFERENCES bellavista.files(file_id) ON DELETE SET NULL;

CREATE TABLE bellavista.follows(
    follower_id UUID NOT NULL,
    followed_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id, followed_id),
    FOREIGN KEY (follower_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    FOREIGN KEY (followed_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    CONSTRAINT no_self_follow CHECK (follower_id <> followed_id)
);

CREATE TABLE bellavista.posts(
    post_id UUID DEFAULT uuidv7() PRIMARY KEY,
    author_id UUID NOT NULL,
    type bellavista.post_type NOT NULL DEFAULT 'NORMAL',
    title VARCHAR(120) DEFAULT NULL,
    body VARCHAR(2000) NOT NULL,
    place_id UUID DEFAULT NULL,
    status bellavista.issue_status DEFAULT NULL,
    resolved_at TIMESTAMPTZ DEFAULT NULL,
    edited_at TIMESTAMPTZ DEFAULT NULL,
    hidden_at TIMESTAMPTZ DEFAULT NULL,
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    FOREIGN KEY (place_id) REFERENCES bellavista.places(place_id) ON DELETE SET NULL,
    CONSTRAINT body_not_blank CHECK (LENGTH(BTRIM(body)) > 0),
    CONSTRAINT proposal_has_title CHECK (type <> 'PROPOSAL' OR title IS NOT NULL),
    CONSTRAINT status_only_on_issues CHECK ((type = 'ISSUE') = (status IS NOT NULL)),
    CONSTRAINT resolved_only_on_lost CHECK (type = 'LOST' OR resolved_at IS NULL)
);

CREATE TABLE bellavista.issue_status_changes(
    change_id UUID DEFAULT uuidv7() PRIMARY KEY,
    post_id UUID NOT NULL,
    status bellavista.issue_status NOT NULL,
    changed_by UUID DEFAULT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES bellavista.posts(post_id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES bellavista.users(user_id) ON DELETE SET NULL
);

CREATE TABLE bellavista.post_attachments(
    post_id UUID NOT NULL,
    file_id UUID NOT NULL,
    position SMALLINT NOT NULL DEFAULT 0,
    PRIMARY KEY (post_id, file_id),
    FOREIGN KEY (post_id) REFERENCES bellavista.posts(post_id) ON DELETE CASCADE,
    FOREIGN KEY (file_id) REFERENCES bellavista.files(file_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.post_likes(
    post_id UUID NOT NULL,
    account_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, account_id),
    FOREIGN KEY (post_id) REFERENCES bellavista.posts(post_id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.post_supports(
    post_id UUID NOT NULL,
    account_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, account_id),
    FOREIGN KEY (post_id) REFERENCES bellavista.posts(post_id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.reposts(
    post_id UUID NOT NULL,
    account_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, account_id),
    FOREIGN KEY (post_id) REFERENCES bellavista.posts(post_id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.comments(
    comment_id UUID DEFAULT uuidv7() PRIMARY KEY,
    post_id UUID NOT NULL,
    author_id UUID NOT NULL,
    parent_id UUID DEFAULT NULL,
    body VARCHAR(150) NOT NULL,
    edited_at TIMESTAMPTZ DEFAULT NULL,
    hidden_at TIMESTAMPTZ DEFAULT NULL,
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (comment_id, post_id),
    FOREIGN KEY (post_id) REFERENCES bellavista.posts(post_id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id, post_id) REFERENCES bellavista.comments(comment_id, post_id) ON DELETE CASCADE,
    CONSTRAINT body_not_blank CHECK (LENGTH(BTRIM(body)) > 0)
);

CREATE TABLE bellavista.comment_likes(
    comment_id UUID NOT NULL,
    account_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id, account_id),
    FOREIGN KEY (comment_id) REFERENCES bellavista.comments(comment_id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.events(
    event_id UUID DEFAULT uuidv7() PRIMARY KEY,
    host_id UUID NOT NULL,
    place_id UUID DEFAULT NULL,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(1000) DEFAULT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ DEFAULT NULL,
    repeat_every bellavista.event_repeat DEFAULT NULL,
    repeat_until DATE DEFAULT NULL,
    hidden_at TIMESTAMPTZ DEFAULT NULL,
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (host_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE,
    FOREIGN KEY (place_id) REFERENCES bellavista.places(place_id) ON DELETE SET NULL,
    CONSTRAINT ends_after_start CHECK (ends_at IS NULL OR ends_at > starts_at),
    CONSTRAINT until_needs_repeat CHECK (repeat_until IS NULL OR repeat_every IS NOT NULL)
);

CREATE TABLE bellavista.event_interests(
    event_id UUID NOT NULL,
    account_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (event_id, account_id),
    FOREIGN KEY (event_id) REFERENCES bellavista.events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES bellavista.accounts(account_id) ON DELETE CASCADE
);

CREATE TABLE bellavista.reports(
    report_id UUID DEFAULT uuidv7() PRIMARY KEY,
    reporter_id UUID NOT NULL,
    target_type bellavista.report_target NOT NULL,
    target_id UUID NOT NULL,
    reason bellavista.report_reason NOT NULL,
    details VARCHAR(500) DEFAULT NULL,
    status bellavista.report_status NOT NULL DEFAULT 'OPEN',
    resolved_by UUID DEFAULT NULL,
    resolved_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (reporter_id, target_type, target_id),
    FOREIGN KEY (reporter_id) REFERENCES bellavista.users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (resolved_by) REFERENCES bellavista.users(user_id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX users_email_idx ON bellavista.users (lower(email));
CREATE UNIQUE INDEX accounts_entity_name_idx ON bellavista.accounts (lower(name)) WHERE type <> 'PERSON';
CREATE INDEX issue_status_changes_post_idx ON bellavista.issue_status_changes (post_id, changed_at);
CREATE INDEX reports_target_idx ON bellavista.reports (target_type, target_id);
CREATE INDEX login_links_email_idx ON bellavista.login_links (email, created_at);
CREATE INDEX reports_status_idx ON bellavista.reports (status, created_at);
CREATE INDEX posts_created_at_idx ON bellavista.posts (created_at DESC);
CREATE INDEX posts_author_idx ON bellavista.posts (author_id, created_at DESC);
CREATE INDEX posts_place_idx ON bellavista.posts (place_id);
CREATE INDEX comments_post_idx ON bellavista.comments (post_id, created_at);
CREATE INDEX comments_author_idx ON bellavista.comments (author_id);
CREATE INDEX events_starts_at_idx ON bellavista.events (starts_at);
CREATE INDEX follows_followed_idx ON bellavista.follows (followed_id);
CREATE INDEX post_likes_account_idx ON bellavista.post_likes (account_id);
CREATE INDEX post_supports_account_idx ON bellavista.post_supports (account_id);
CREATE INDEX reposts_account_idx ON bellavista.reposts (account_id, created_at DESC);
CREATE INDEX event_interests_account_idx ON bellavista.event_interests (account_id);
CREATE INDEX account_members_user_idx ON bellavista.account_members (user_id);

CREATE OR REPLACE FUNCTION bellavista.fn_update_updated_at_column()
RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_update_accounts_updated_at
    BEFORE UPDATE ON bellavista.accounts
    FOR EACH ROW
    EXECUTE FUNCTION bellavista.fn_update_updated_at_column();

CREATE TRIGGER tr_update_users_updated_at
    BEFORE UPDATE ON bellavista.users
    FOR EACH ROW
    EXECUTE FUNCTION bellavista.fn_update_updated_at_column();

CREATE TRIGGER tr_update_posts_updated_at
    BEFORE UPDATE ON bellavista.posts
    FOR EACH ROW
    EXECUTE FUNCTION bellavista.fn_update_updated_at_column();

CREATE TRIGGER tr_update_comments_updated_at
    BEFORE UPDATE ON bellavista.comments
    FOR EACH ROW
    EXECUTE FUNCTION bellavista.fn_update_updated_at_column();

CREATE TRIGGER tr_update_events_updated_at
    BEFORE UPDATE ON bellavista.events
    FOR EACH ROW
    EXECUTE FUNCTION bellavista.fn_update_updated_at_column();
