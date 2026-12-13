import { useLocalSearchParams } from "expo-router";
import { SignInScreen } from "@/features/auth/SignInScreen";
import { ServerAddress } from "@/features/server/ServerAddress";
import { useNeedsServer } from "@/lib/server";

/**
 * Sign in: the first screen (the team, Criar conta, the e-mail and the providers' marks), the e-mail, the password and
 * the name on one screen. Come with an e-mail (an invitation's link, "Already have an account? Sign in", a request that
 * ended), it opens on that e-mail, looked up at once, straight to the password. On a build without a server of its own
 * and none chosen yet, "Onde fica o seu agentes.chat?" comes first, in its place: once a server is chosen (its address
 * or a QR code), this same screen is the sign-in.
 */
export default function SignIn() {
  const params = useLocalSearchParams<{ email?: string }>();
  const needsServer = useNeedsServer();
  if (needsServer) return <ServerAddress onDone={() => {}} />;
  // A link can reuse the open sign-in route. A new address needs its own lookup, stage and draft.
  if (typeof params.email === "string") return <SignInScreen key={params.email} start="in" email={params.email} />;
  return <SignInScreen />;
}
