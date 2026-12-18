import { chatGPTSignInPath, chatGPTSignOutPath } from "./chatgpt-auth";
import Portal from "./Portal";
import { paths, type PageName } from "./paths";

export default function GamePage({ page }: { page: PageName }) {
  return (
    <Portal
      page={page}
      login={chatGPTSignInPath(paths["My Profile"])}
      logout={chatGPTSignOutPath()}
    />
  );
}
