export class AuthUtils {
  static generateSupabaseId(): string {
    return `sb_${crypto.randomUUID()}`;
  }

  static generateToken(user: { id: string; email: string; role: string }): string {
    // TODO: Replace with real JWT signing via Supabase
    return Buffer.from(JSON.stringify({ sub: user.id, email: user.email, role: user.role })).toString(
      "base64"
    );
  }
}
