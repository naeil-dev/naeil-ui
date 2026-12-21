import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";
import { locales, defaultLocale } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
});

const navigation = createNavigation(routing);
export const { Link, redirect, usePathname, getPathname } = navigation;

// Let the consumer's Next version supply the router shape. Inferring the
// declaration here embeds 16.5-only types such as PreparedNavigation.
type Navigation = ReturnType<typeof createNavigation<typeof locales, "as-needed">>;
export const useRouter: Navigation["useRouter"] = navigation.useRouter;
