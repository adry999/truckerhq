import { Button } from "@/shared/ui/Button";
import { Card } from "@/shared/ui/Card";
import { Field, TextInput } from "@/shared/ui/Field";

const ERRORS: Record<string, string> = {
  invalid: "Wrong password.",
  "rate-limited": "Too many attempts. Try again in 15 minutes.",
};

/** Plain HTML form posting to the login route; works without JavaScript. */
export function LoginForm({ error }: { error?: string }) {
  const message = error ? ERRORS[error] : undefined;
  return (
    <Card className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="font-display text-3xl font-extrabold uppercase leading-none">Sign in</h1>
      <form method="post" action="/admin/session" className="flex flex-col gap-4">
        <Field label="Password" error={message}>
          <TextInput type="password" name="password" autoComplete="current-password" required autoFocus />
        </Field>
        <Button type="submit" block>
          Sign in
        </Button>
      </form>
    </Card>
  );
}
