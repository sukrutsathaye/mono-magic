import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { MagicAuthForm, MagicButton, MagicChip, MagicDataTable, MagicNavbar, MagicNotificationFeed, MagicShowcaseCatalog, MagicSidebar, type MagicNotificationItem } from "../../src";
import { ComponentSection, SpecimenGrid, WideSpecimen } from "./ComponentSection";
import { matchesComponent } from "./registry";

const PROJECT_ROWS = [
  { id: "apollo", name: "Apollo redesign", owner: "Maya Chen", status: "In review", progress: 82 },
  { id: "atlas", name: "Atlas analytics", owner: "Liam Patel", status: "On track", progress: 68 },
  { id: "juniper", name: "Juniper mobile", owner: "Sofia Reyes", status: "At risk", progress: 41 },
  { id: "orion", name: "Orion onboarding", owner: "Noah Williams", status: "On track", progress: 74 },
] as const;

const PROJECT_COLUMNS = [
  { id: "name", header: "Project", accessorKey: "name", sortable: true },
  { id: "owner", header: "Owner", accessorKey: "owner", sortable: true },
  { id: "status", header: "Status", accessorKey: "status" },
  { id: "progress", header: "Progress", accessorKey: "progress", align: "right", sortable: true },
] as const;

const CATALOG_ITEMS = [
  { id: "react", title: "React component health", packageName: "@mono-magic/react-mui", category: "Components", framework: "React 19 + MUI 9", description: "Accessibility and visual coverage for the complete web library.", tags: ["Material 3", "React"], status: "passing" as const, primaryLabel: "Open gallery", metrics: [{ label: "Keyboard coverage", value: 96, threshold: 90 }, { label: "Contrast checks", value: 92, threshold: 90 }] },
  { id: "tokens", title: "Token migration", packageName: "@mono-magic/contracts", category: "Foundations", framework: "TypeScript", description: "Shared color, size, and shape contracts across framework implementations.", tags: ["Tokens", "Contracts"], status: "warning" as const, primaryLabel: "Review tokens", metrics: [{ label: "Migrated products", value: 74, threshold: 85 }] },
  { id: "docs", title: "Usage guidance", packageName: "magic-docs", category: "Documentation", framework: "Markdown", description: "Living examples, composition guidance, and common misuse checks.", tags: ["Docs", "Adoption"], status: "pending" as const, primaryLabel: "Read guidance", metrics: [{ label: "Documented exports", value: 88, threshold: 80 }] },
] as const;

const SIDEBAR_ITEMS = [
  { id: "overview", label: "Overview", icon: "dashboard", active: true },
  { id: "projects", label: "Projects", icon: "folder", badgeCount: 4, children: [{ id: "design-system", label: "Design System", icon: "palette" }, { id: "telemetry", label: "Telemetry", icon: "sensors" }] },
  { id: "inbox", label: "Inbox", icon: "inbox", badgeCount: 12, badgeColor: "error" as const },
] as const;

const NOTIFICATIONS: readonly MagicNotificationItem[] = [
  { id: "release", title: "Release 2.4 is ready", message: "All accessibility checks passed for the React package.", timestamp: "8m ago", severity: "success", read: false, category: "Release", icon: "rocket_launch" },
  { id: "contrast", title: "Contrast needs review", message: "Tertiary text on the Nordic Slate surface needs attention.", timestamp: "32m ago", severity: "warning", read: false, critical: true, category: "Review", icon: "visibility", actions: [{ id: "review", label: "Review tokens", variant: "filled", color: "primary" }] },
  { id: "comment", title: "Maya left a note", message: "The compact table treatment is ready for your review.", timestamp: "1h ago", severity: "info", read: true, category: "Feedback", avatarText: "MC" },
];

export function OrganismGallery({ query }: { query: string }) {
  const show = (name: string) => matchesComponent(name, query);
  return (
    <>
      {show("MagicDataTable") ? <ComponentSection name="MagicDataTable" tier="Organism" description="A data-rich table with search, sorting, selection, expansion, pagination, loading, empty, and disabled behavior." snippet={`<MagicDataTable columns={projectColumns} rows={projects} searchable selectable expandable paginated pageSize={5} />`}>
        <WideSpecimen label="search, sort, select, expand, and paginate">
          <MagicDataTable
            caption="Active product projects"
            columns={PROJECT_COLUMNS}
            rows={PROJECT_ROWS}
            searchable
            selectable
            expandable
            paginated
            pageSize={3}
            renderCell={(row, column) => column.id === "status" ? <MagicChip size="xs" label={row.status} color={row.status === "At risk" ? "warning" : "primary"} /> : column.id === "progress" ? `${row.progress}%` : undefined}
            renderExpandedRow={(row) => <Box sx={{ p: 1 }}><Typography variant="body2">{row.name} is owned by {row.owner}. Current delivery confidence is {row.progress}%.</Typography></Box>}
            toolbarActions={<MagicButton size="sm" label="New project" leadingIcon="add" />}
          />
        </WideSpecimen>
        <Box sx={{ mt: 3 }}><SpecimenGrid>
          <WideSpecimen label="loading"><MagicDataTable columns={PROJECT_COLUMNS} rows={PROJECT_ROWS} loading caption="Projects loading" /></WideSpecimen>
          <WideSpecimen label="empty"><MagicDataTable columns={PROJECT_COLUMNS} rows={[]} emptyMessage="No projects match this workspace filter." /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicDataTable columns={PROJECT_COLUMNS} rows={PROJECT_ROWS} searchable selectable disabled /></WideSpecimen>
        </SpecimenGrid></Box>
      </ComponentSection> : null}

      {show("MagicNavbar") ? <ComponentSection name="MagicNavbar" tier="Organism" description="A composed application bar with brand, navigation, search, theme controls, notifications, and an account menu." snippet={`<MagicNavbar brandTitle="Northstar" items={navItems} searchable notificationCount={4} userName="Maya Chen" />`}>
        <WideSpecimen label="full product navigation">
          <MagicNavbar
            brandTitle="Northstar"
            brandLogo="auto_awesome"
            items={[{ id: "overview", label: "Overview", icon: "space_dashboard", active: true }, { id: "projects", label: "Projects", icon: "folder", badgeCount: 8 }, { id: "team", label: "Team", icon: "group" }]}
            searchable
            searchPlaceholder="Search projects"
            notificationCount={4}
            themeMode="light"
            userName="Maya Chen"
            userMenuItems={[{ id: "profile", label: "Profile", icon: "person" }, { id: "settings", label: "Settings", icon: "settings" }, { id: "signout", label: "Sign out", icon: "logout" }]}
            elevated
          />
        </WideSpecimen>
        <Box sx={{ mt: 3 }}><SpecimenGrid>
          <WideSpecimen label="loading"><MagicNavbar brandTitle="Northstar" loading items={[{ id: "overview", label: "Overview" }]} /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicNavbar brandTitle="Archived workspace" disabled searchable userName="Maya Chen" /></WideSpecimen>
        </SpecimenGrid></Box>
      </ComponentSection> : null}

      {show("MagicShowcaseCatalog") ? <ComponentSection name="MagicShowcaseCatalog" tier="Organism" description="A searchable, category-filtered catalog composing cards, chips, badges, progress, and realistic health metrics." snippet={`<MagicShowcaseCatalog title="Library health" items={catalogItems} searchable columns={3} />`}>
        <WideSpecimen label="search, category filters, metrics, and actions"><MagicShowcaseCatalog title="Design system health" subtitle="Track adoption and quality across shared libraries" items={CATALOG_ITEMS} searchable columns={3} /></WideSpecimen>
        <Box sx={{ mt: 3 }}><SpecimenGrid>
          <WideSpecimen label="loading"><MagicShowcaseCatalog title="Loading libraries" items={CATALOG_ITEMS} loading searchable /></WideSpecimen>
          <WideSpecimen label="empty and disabled"><MagicShowcaseCatalog title="Archived libraries" items={[]} emptyMessage="No archived libraries in this workspace." searchable disabled /></WideSpecimen>
        </SpecimenGrid></Box>
      </ComponentSection> : null}

      {show("MagicSidebar") ? <ComponentSection name="MagicSidebar" tier="Organism" description="Persistent, mini-rail, and modal navigation with nested items, collapsible groups, badges, and active destinations." snippet={`<MagicSidebar headerTitle="Northstar" items={navigationItems} groups={workspaceGroups} showCollapseToggle />`}>
        <WideSpecimen label="persistent navigation with nested destinations"><Box sx={{ minHeight: 460, display: "flex" }}><MagicSidebar headerTitle="Northstar" headerSubtitle="Product workspace" headerLogo="auto_awesome" items={SIDEBAR_ITEMS} groups={[{ id: "platform", title: "Platform", icon: "hub", collapsible: true, defaultExpanded: true, items: [{ id: "analytics", label: "Analytics", icon: "analytics" }, { id: "deployments", label: "Deployments", icon: "rocket_launch", badgeCount: 2 }] }]} showCollapseToggle /></Box></WideSpecimen>
        <Box sx={{ mt: 3 }}><SpecimenGrid><WideSpecimen label="collapsed mini rail"><MagicSidebar variant="mini" defaultCollapsed headerTitle="Northstar" items={SIDEBAR_ITEMS} /></WideSpecimen><WideSpecimen label="disabled"><MagicSidebar headerTitle="Archived workspace" items={SIDEBAR_ITEMS} disabled /></WideSpecimen></SpecimenGrid></Box>
      </ComponentSection> : null}

      {show("MagicAuthForm") ? <ComponentSection name="MagicAuthForm" tier="Organism" description="A complete sign-in, registration, and password-reset workflow with validation, OAuth actions, and loading states." snippet={`<MagicAuthForm logo="auto_awesome" subtitle="Sign in to Northstar" oauthProviders={providers} onSubmit={handleSubmit} />`}>
        <SpecimenGrid>
          <WideSpecimen label="interactive authentication"><MagicAuthForm logo="auto_awesome" subtitle="Sign in to your Northstar workspace" oauthProviders={[{ id: "google", label: "Continue with Google" }, { id: "github", label: "Continue with GitHub" }]} /></WideSpecimen>
          <WideSpecimen label="loading"><MagicAuthForm logo="auto_awesome" loading availableModes={["sign-in"]} /></WideSpecimen>
          <WideSpecimen label="validation feedback"><MagicAuthForm logo="auto_awesome" availableModes={["sign-in"]} values={{ email: "maya@example.com" }} errors={{ password: "Enter your password to continue." }} statusMessage="Your session expired. Please sign in again." statusSeverity="warning" /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicNotificationFeed") ? <ComponentSection name="MagicNotificationFeed" tier="Organism" description="A filterable activity stream with read state, critical alerts, inline actions, and dismissal controls." snippet={`<MagicNotificationFeed title="Workspace activity" items={notifications} showMarkAllRead showClearAll />`}>
        <SpecimenGrid>
          <WideSpecimen label="all, unread, and critical filters"><MagicNotificationFeed title="Workspace activity" items={NOTIFICATIONS} showMarkAllRead showClearAll /></WideSpecimen>
          <WideSpecimen label="compact outlined feed"><MagicNotificationFeed title="Release updates" items={NOTIFICATIONS.slice(0, 2)} dense elevated={false} showCategoryChips={false} /></WideSpecimen>
          <WideSpecimen label="loading"><MagicNotificationFeed title="Loading activity" items={NOTIFICATIONS} loading /></WideSpecimen>
          <WideSpecimen label="empty"><MagicNotificationFeed title="Archived activity" items={[]} emptyMessage="Everything is archived. New workspace activity will appear here." /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}
    </>
  );
}
