import { chatGPTSignInPath, chatGPTSignOutPath } from "./chatgpt-auth";
import Portal from "./Portal";

export default function Page() {
  return (
    <Portal
      login={chatGPTSignInPath("/?join=1")}
      logout={chatGPTSignOutPath()}
    />
  );
}
