package es.killobyte.bellavista.backend.account;

public record MembershipResponse(AccountResponse account, MemberRole role) {
    public static MembershipResponse from(AccountMember member) {
        return new MembershipResponse(AccountResponse.from(member.getAccount()), member.getRole());
    }
}
