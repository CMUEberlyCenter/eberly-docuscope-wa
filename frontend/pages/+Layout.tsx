/**
 * @fileoverview Layout component for the application.
 * Mostly responsible for importing global styles and providing a wrapper for
 * the entire app.
 */
import { adminPlugin } from "#/lib/auth/admin-plugin.ts";
import { authClient } from "#/utils/auth-client.ts";
import { TooltipProvider } from "#components/ui/tooltip.tsx";
import { organizationPlugin } from "@better-auth-ui/core/plugins/organization";
import { AuthProvider } from "@better-auth-ui/react";
import { type FC, type ReactNode } from "react";
import { navigate } from "vike/client/router";
import "./index.scss";
import "./tailwind.css";

export const Layout: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="layout" id="page-content">
    <TooltipProvider>
      <AuthProvider
        authClient={authClient}
        baseURL={import.meta.env.PUBLIC_ENV__BASE_URL}
        emailAndPassword={{ enabled: false }}
        navigate={({ to, replace }) =>
          navigate(to, { overwriteLastHistoryEntry: replace })
        }
        plugins={[adminPlugin(), organizationPlugin()]}
        redirectTo="/myprose"
        socialProviders={["google"]}
        Link={({ href, children, ...props }) => (
          <a
            href={href}
            {...props}
            onClick={(e) => {
              e.preventDefault();
              navigate(href);
            }}
          >
            {children}
          </a>
        )}
      >
        {children}
      </AuthProvider>
    </TooltipProvider>
  </div>
);
