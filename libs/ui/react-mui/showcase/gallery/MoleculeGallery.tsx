import { useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  MagicAccordion,
  MagicAlert,
  MagicAvatar,
  MagicAvatarGroup,
  MagicBreadcrumbs,
  MagicButton,
  MagicCard,
  MagicDatePicker,
  MagicDialog,
  MagicFormField,
  MagicIcon,
  MagicListItem,
  MagicMenu,
  MagicPagination,
  MagicRating,
  MagicSearchBar,
  MagicSelect,
  MagicStepper,
  MagicTabs,
  MagicTextInput,
  MagicToast,
} from "../../src";
import { Specimen } from "../primitives";
import { ComponentSection, SpecimenGrid, WideSpecimen } from "./ComponentSection";
import { matchesComponent } from "./registry";

const RELEASE_ITEMS = [
  { id: "overview", title: "What changed?", summary: "Release 2.4", content: "New workspace analytics, improved keyboard navigation, and eleven purpose-built Material 3 themes.", icon: "new_releases", expanded: true },
  { id: "migration", title: "Migration notes", summary: "8 minutes", content: "Replace local color values with semantic intents and wrap the application in MagicMuiThemeProvider.", icon: "sync_alt" },
  { id: "archive", title: "Archived release", summary: "Read only", content: "This release is archived.", disabled: true },
] as const;

const BREADCRUMBS = [
  { id: "home", label: "Northstar", href: "#home", icon: "home" },
  { id: "workspaces", label: "Workspaces", href: "#workspaces" },
  { id: "design", label: "Design systems", href: "#design" },
  { id: "magic", label: "Magic", current: true },
] as const;

const MENU_ITEMS = [
  { id: "edit", label: "Edit project", icon: "edit" },
  { id: "duplicate", label: "Duplicate", icon: "content_copy" },
  { id: "share", label: "Share", icon: "share", children: [{ id: "link", label: "Copy public link", icon: "link" }, { id: "invite", label: "Invite teammates", icon: "person_add" }] },
  { id: "archive", label: "Archive", icon: "archive" },
] as const;

const TEAM = [
  { id: "maya", name: "Maya Chen", status: "online" as const },
  { id: "liam", name: "Liam Patel", color: "secondary" as const },
  { id: "sofia", name: "Sofia Reyes", color: "tertiary" as const, status: "busy" as const },
  { id: "noah", name: "Noah Williams", color: "success" as const },
] as const;

const TABS = [
  { id: "summary", label: "Summary", icon: "space_dashboard", content: "Release health is strong. All accessibility checks passed and documentation is ready for review." },
  { id: "comments", label: "Comments", icon: "forum", badgeContent: 6, content: "Maya confirmed the empty-state copy; Liam asked for one final keyboard navigation check." },
  { id: "history", label: "History", icon: "history", content: "Version 2.4 was created on Monday and approved by the design systems council." },
  { id: "archive", label: "Archive", icon: "archive", disabled: true, content: "Archived releases are unavailable." },
] as const;

function DialogExample() {
  const [size, setSize] = useState<"sm" | "md" | "lg" | "fullscreen" | null>(null);
  return (
    <>
      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }} useFlexGap>
        {(["sm", "md", "lg", "fullscreen"] as const).map((item) => <MagicButton key={item} variant="outlined" label={`Open ${item}`} onClick={() => setSize(item)} />)}
      </Stack>
      <MagicDialog
        open={size !== null}
        size={size ?? "md"}
        title="Publish Magic 2.4?"
        subtitle="Design systems · Release workflow"
        content="Publishing updates the shared tokens and component guidance for every connected product team."
        actions={[{ id: "cancel", label: "Keep draft", variant: "text" }, { id: "publish", label: "Publish release", variant: "filled", icon: "publish" }]}
        onClose={() => setSize(null)}
        onActionClick={() => setSize(null)}
      />
    </>
  );
}

function DismissibleAlertExample() {
  const [visible, setVisible] = useState(true);
  return visible ? <MagicAlert severity="success" title="Checks complete" message="All 34 exports rendered successfully." dismissible onDismiss={() => setVisible(false)} actionLabel="View report" /> : <MagicButton label="Restore success alert" variant="outlined" onClick={() => setVisible(true)} />;
}

function ToastExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <MagicButton label="Show saved notification" leadingIcon="notifications" onClick={() => setOpen(true)} />
      <MagicToast open={open} severity="success" title="Changes saved" message="The workspace theme is ready to share." duration={null} actionLabel="Undo" dismissible onClose={() => setOpen(false)} onAction={() => setOpen(false)} />
    </>
  );
}

export function MoleculeGallery({ query }: { query: string }) {
  const show = (name: string) => matchesComponent(name, query);
  return (
    <>
      {show("MagicAccordion") ? <ComponentSection name="MagicAccordion" tier="Molecule" description="Accordion panels organize supporting detail with single or multiple expansion and outlined or raised surfaces." snippet={`<MagicAccordion items={releaseNotes} defaultExpandedIds={['overview']} multiple />`}>
        <SpecimenGrid>
          <WideSpecimen label="outlined · single expansion"><MagicAccordion items={RELEASE_ITEMS} appearance="outlined" /></WideSpecimen>
          <WideSpecimen label="raised · multiple expansion"><MagicAccordion items={RELEASE_ITEMS} appearance="raised" multiple defaultExpandedIds={["overview", "migration"]} /></WideSpecimen>
          <WideSpecimen label="small density"><MagicAccordion items={RELEASE_ITEMS} size="sm" /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicAlert") ? <ComponentSection name="MagicAlert" tier="Molecule" description="Inline alerts pair semantic severity with standard, filled, or outlined emphasis, optional actions, and dismissal." snippet={`<MagicAlert severity="warning" variant="outlined" title="Review required" message="Two checks need attention." actionLabel="Review" dismissible />`}>
        <SpecimenGrid>
          {(["info", "success", "warning", "error"] as const).map((severity) => <WideSpecimen key={severity} label={`severity="${severity}" · standard`}><MagicAlert severity={severity} title={severity === "info" ? "Scheduled maintenance" : severity === "success" ? "Release approved" : severity === "warning" ? "Contrast review" : "Publish failed"} message={severity === "info" ? "Analytics will pause briefly on Sunday." : severity === "success" ? "Magic 2.4 is ready for product teams." : severity === "warning" ? "Two custom themes need another contrast check." : "Reconnect the package registry and try again."} /></WideSpecimen>)}
          <WideSpecimen label="filled"><MagicAlert severity="warning" variant="filled" title="Usage limit approaching" message="This workspace has used 85% of its monthly previews." /></WideSpecimen>
          <WideSpecimen label="outlined · dismissible and action"><DismissibleAlertExample /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicAvatar") ? <ComponentSection name="MagicAvatar" tier="Molecule" description="Avatars derive initials from real names and support icon fallbacks, shapes, semantic colors, and presence." snippet={`<MagicAvatar name="Maya Chen" status="online" />\n<MagicAvatar initials="SR" shape="rounded" color="tertiary" />`}>
        <SpecimenGrid>
          <Specimen label="derived initials · online"><MagicAvatar name="Maya Chen" status="online" statusLabel="Online" /></Specimen>
          <Specimen label="rounded · busy"><MagicAvatar name="Sofia Reyes" shape="rounded" color="tertiary" status="busy" /></Specimen>
          <Specimen label="square · offline"><MagicAvatar initials="NW" shape="square" color="neutral" status="offline" /></Specimen>
          <Specimen label="icon fallback"><MagicAvatar icon="group" color="secondary" ariaLabel="Design team" /></Specimen>
          <WideSpecimen label="sizes · xs through xl"><Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }} useFlexGap>{(["xs", "sm", "md", "lg", "xl"] as const).map((size) => <MagicAvatar key={size} size={size} name="Maya Chen" />)}</Stack></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicAvatarGroup") ? <ComponentSection name="MagicAvatarGroup" tier="Molecule" description="Avatar groups present collaborators with controlled overflow and tight or normal overlap." snippet={`<MagicAvatarGroup items={team} max={3} spacing="normal" />`}>
        <SpecimenGrid>
          <WideSpecimen label="normal spacing · max 3"><MagicAvatarGroup items={TEAM} max={3} /></WideSpecimen>
          <WideSpecimen label="tight spacing · large"><MagicAvatarGroup items={TEAM} max={4} size="lg" spacing="tight" /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicBreadcrumbs") ? <ComponentSection name="MagicBreadcrumbs" tier="Molecule" description="Breadcrumbs expose hierarchy with links, icons, accessible current-page state, collapsing, and custom separators." snippet={`<MagicBreadcrumbs items={crumbs} maxItems={3} separator="chevron_right" />`}>
        <SpecimenGrid>
          <WideSpecimen label="full trail"><MagicBreadcrumbs items={BREADCRUMBS} /></WideSpecimen>
          <WideSpecimen label="collapsed · icon separator"><MagicBreadcrumbs items={BREADCRUMBS} maxItems={3} separator="chevron_right" /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicBreadcrumbs items={BREADCRUMBS} disabled /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicCard") ? <ComponentSection name="MagicCard" tier="Molecule" description="Cards compose headers, media, content, actions, chips, and custom slots on outlined or raised surfaces." snippet={`<MagicCard title="Apollo redesign" content="Ready for engineering review." appearance="outlined" variant="with-actions" actions={[{ label: 'Open project', icon: 'arrow_forward' }]} />`}>
        <SpecimenGrid>
          <MagicCard title="Apollo redesign" subtitle="Updated by Maya · 12 min ago" content="The new onboarding flow is ready for engineering review." actions={[{ id: "open", label: "Open project", icon: "arrow_forward" }]} variant="with-actions" />
          <MagicCard title="Research synthesis" subtitle="12 interviews · 4 themes" content="Teams want clearer migration guidance and fewer duplicated patterns." appearance="raised" chips={[{ id: "research", label: "Research" }, { id: "q4", label: "Q4" }]} variant="with-chips" />
          <MagicCard title="Component health" content="All core controls have keyboard and contrast coverage." mediaSlot={<Box sx={{ p: 4, display: "grid", placeItems: "center", bgcolor: "primary.main", color: "primary.contrastText" }}><MagicIcon icon="monitoring" size="xl" /></Box>} actions={[{ id: "report", label: "View report", variant: "text" }]} variant="with-actions" />
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicDatePicker") ? <ComponentSection name="MagicDatePicker" tier="Molecule" description="Native date inputs cover single dates, ranges, optional time, boundaries, clearing, and validation." snippet={`<MagicDatePicker label="Launch date" defaultValue="2027-03-18" clearable />\n<MagicDatePicker mode="range" label="Research window" />`}>
        <SpecimenGrid>
          <WideSpecimen label="single · clearable"><MagicDatePicker label="Launch date" defaultValue="2027-03-18" clearable /></WideSpecimen>
          <WideSpecimen label="range"><MagicDatePicker mode="range" label="Research window" defaultRangeValue={{ start: "2027-02-08", end: "2027-02-19" }} /></WideSpecimen>
          <WideSpecimen label="date and time · minimum boundary"><MagicDatePicker label="Review starts" enableTime defaultValue="2027-03-18T14:30" minDate="2027-01-01T00:00" /></WideSpecimen>
          <WideSpecimen label="error"><MagicDatePicker label="Launch date" required errorText="Choose a date after the research window." defaultValue="2027-01-02" /></WideSpecimen>
          <WideSpecimen label="disabled and readOnly"><MagicDatePicker label="Archived on" defaultValue="2026-11-04" disabled /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicDialog") ? <ComponentSection name="MagicDialog" tier="Molecule" description="Dialogs support four responsive sizes, structured actions, independent scrolling, dismissal controls, and custom slots." snippet={`const [open, setOpen] = useState(false);\n<MagicDialog open={open} title="Publish release?" content="Connected teams will receive this version." actions={[{ label: 'Publish', variant: 'filled' }]} onClose={() => setOpen(false)} />`}>
        <WideSpecimen label="Open each responsive size; Escape and close return focus"><DialogExample /></WideSpecimen>
      </ComponentSection> : null}

      {show("MagicFormField") ? <ComponentSection name="MagicFormField" tier="Molecule" description="The form-field shell owns labels, hints, required markers, errors, density, and prefix or suffix adornments." snippet={`<MagicFormField label="Work email" hint="Use your company address" required>\n  <MagicTextInput type="email" />\n</MagicFormField>`}>
        <SpecimenGrid>
          <WideSpecimen label="outlined · hint and required"><MagicFormField label="Work email" hint="Use your company address" required><MagicTextInput type="email" placeholder="maya@northstar.studio" /></MagicFormField></WideSpecimen>
          <WideSpecimen label="filled · prefix"><MagicFormField label="Project budget" appearance="filled" prefix="payments" hint="Annual software budget"><MagicTextInput type="number" defaultValue="24000" /></MagicFormField></WideSpecimen>
          <WideSpecimen label="error · suffix"><MagicFormField label="Workspace URL" errorText="This workspace name is already taken." suffix="link"><MagicTextInput defaultValue="northstar" invalid /></MagicFormField></WideSpecimen>
          <WideSpecimen label="always-floating label"><MagicFormField label="Team" floatLabel="always" hint="Visible before the first member joins"><MagicTextInput placeholder="Design systems" /></MagicFormField></WideSpecimen>
          <WideSpecimen label="disabled"><MagicFormField label="Workspace ID" disabled hint="Managed by your administrator"><MagicTextInput defaultValue="northstar-01" /></MagicFormField></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicListItem") ? <ComponentSection name="MagicListItem" tier="Molecule" description="List items combine overlines, primary and secondary text, identity, metadata, badges, selection, and density." snippet={`<MagicListItem primaryText="Maya Chen" secondaryText="Design systems lead" leadingAvatarText="MC" trailingBadge={3} interactive selectable />`}>
        <SpecimenGrid>
          {(["standard", "outlined", "filled"] as const).map((appearance) => <WideSpecimen key={appearance} label={`appearance="${appearance}"`}><MagicListItem appearance={appearance} primaryText="Maya Chen" secondaryText="Design systems lead" overlineText="Owner" leadingAvatarText="MC" trailingBadge={3} interactive divider /></WideSpecimen>)}
          <WideSpecimen label="selected · trailing icon"><MagicListItem primaryText="Accessibility audit" secondaryText="Completed this morning" leadingIcon="check_circle" trailingIcon="chevron_right" selectable selected /></WideSpecimen>
          <WideSpecimen label="dense · metadata"><MagicListItem dense primaryText="Magic 2.4 release notes" secondaryText="Markdown · 18 KB" leadingIcon="description" trailingText="12 min" interactive /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicListItem primaryText="Archived workspace" secondaryText="Contact an administrator to restore" leadingIcon="archive" disabled /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicMenu") ? <ComponentSection name="MagicMenu" tier="Molecule" description="Menus support button and icon triggers, nested actions, links, backdrop options, and accessible keyboard dismissal." snippet={`<MagicMenu triggerLabel="Project actions" items={[{ label: 'Edit project', icon: 'edit' }, { label: 'Archive', icon: 'archive' }]} />`}>
        <SpecimenGrid>
          <Specimen label="button trigger · nested share menu"><MagicMenu triggerLabel="Project actions" triggerIcon="more_horiz" items={MENU_ITEMS} /></Specimen>
          <Specimen label="icon trigger"><MagicMenu triggerType="icon" triggerIcon="more_vert" ariaLabel="Open project actions" items={MENU_ITEMS} /></Specimen>
          <Specimen label="outlined trigger · backdrop"><MagicMenu triggerLabel="Manage release" triggerVariant="outlined" hasBackdrop items={MENU_ITEMS} /></Specimen>
          <Specimen label="disabled"><MagicMenu triggerLabel="Archived project" items={MENU_ITEMS} disabled /></Specimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicPagination") ? <ComponentSection name="MagicPagination" tier="Molecule" description="Pagination includes first and last jumps, sibling and boundary counts, total summaries, and page-size selection." snippet={`<MagicPagination totalItems={128} defaultPage={3} showFirstLast showTotalCount showPageSizeSelector />`}>
        <SpecimenGrid>
          {(["text", "outlined", "filled"] as const).map((variant) => <WideSpecimen key={variant} label={`variant="${variant}"`}><MagicPagination totalItems={96} defaultPage={4} variant={variant} showFirstLast /></WideSpecimen>)}
          <WideSpecimen label="circular · page-size selector and total"><MagicPagination totalItems={128} defaultPage={3} shape="circular" showTotalCount showPageSizeSelector pageSizeOptions={[10, 25, 50]} /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicPagination totalItems={50} defaultPage={2} disabled showTotalCount /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicRating") ? <ComponentSection name="MagicRating" tier="Molecule" description="Ratings support whole and half steps, custom icons, review counts, read-only display, and disabled states." snippet={`<MagicRating label="Onboarding quality" defaultValue={4.5} precision={0.5} showValue reviewCount={128} />`}>
        <SpecimenGrid>
          <Specimen label="whole-step interactive"><MagicRating label="Onboarding quality" defaultValue={4} showValue /></Specimen>
          <Specimen label="half-step · review count"><MagicRating label="Documentation rating" defaultValue={4.5} precision={0.5} showValue reviewCount={128} /></Specimen>
          <Specimen label="readOnly · custom icons"><MagicRating label="Community favorites" value={3} readOnly icon="favorite" emptyIcon="favorite_border" color="error" /></Specimen>
          <Specimen label="disabled"><MagicRating label="Archived rating" value={2} disabled showValue /></Specimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicSearchBar") ? <ComponentSection name="MagicSearchBar" tier="Molecule" description="Search composes a labelled input and submit action in a semantic search landmark with loading and disabled states." snippet={`<MagicSearchBar label="Search projects" placeholder="Try “Apollo”" defaultQuery="Apollo" onSearch={runSearch} />`}>
        <SpecimenGrid>
          <WideSpecimen label="default · initial query"><MagicSearchBar label="Search projects" placeholder="Try “Apollo”" defaultQuery="Apollo" /></WideSpecimen>
          <WideSpecimen label="outlined submit · compact"><MagicSearchBar label="Find a component" placeholder="Button, dialog, table…" buttonVariant="outlined" size="sm" /></WideSpecimen>
          <WideSpecimen label="loading"><MagicSearchBar label="Search releases" defaultQuery="2.4" loading /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicSearchBar label="Search archive" disabled /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicSelect") ? <ComponentSection name="MagicSelect" tier="Molecule" description="Selects provide single and multiple choices, option groups, placeholders, validation, and rich trigger summaries." snippet={`<MagicSelect label="Deployment region" options={[{ value: 'eu', label: 'Europe' }, { value: 'us', label: 'United States' }]} defaultValue="eu" />`}>
        <SpecimenGrid>
          <WideSpecimen label="single select"><MagicSelect label="Deployment region" options={[{ value: "eu", label: "Europe" }, { value: "us", label: "United States" }, { value: "apac", label: "Asia Pacific" }]} defaultValue="eu" /></WideSpecimen>
          <WideSpecimen label="multiple"><MagicSelect label="Notify teams" multiple options={[{ value: "design", label: "Design" }, { value: "engineering", label: "Engineering" }, { value: "research", label: "Research" }]} defaultValue={["design", "engineering"]} /></WideSpecimen>
          <WideSpecimen label="grouped options"><MagicSelect label="Component tier" optionGroups={[{ label: "Primitives", options: [{ value: "button", label: "Button" }, { value: "input", label: "Text input" }] }, { label: "Patterns", options: [{ value: "dialog", label: "Dialog" }, { value: "table", label: "Data table" }] }]} defaultValue="button" /></WideSpecimen>
          <WideSpecimen label="error"><MagicSelect label="Release owner" required errorText="Assign an owner before publishing." placeholder="Choose a teammate" options={[{ value: "maya", label: "Maya Chen" }, { value: "liam", label: "Liam Patel" }]} /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicSelect label="Archived workspace" options={[{ value: "northstar", label: "Northstar Studio" }]} defaultValue="northstar" disabled /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicStepper") ? <ComponentSection name="MagicStepper" tier="Molecule" description="Steppers expose linear and non-linear workflows with horizontal or vertical layout, completed, optional, and error states." snippet={`<MagicStepper steps={steps} defaultActiveStep={1} linear />`}>
        <SpecimenGrid>
          <WideSpecimen label="horizontal · linear"><MagicStepper defaultActiveStep={1} linear steps={[{ id: "tokens", label: "Define tokens", completed: true }, { id: "components", label: "Build components" }, { id: "review", label: "Accessibility review", optional: true }]} /></WideSpecimen>
          <WideSpecimen label="alternative labels · error"><MagicStepper alternativeLabel defaultActiveStep={1} steps={[{ id: "draft", label: "Draft", completed: true }, { id: "checks", label: "Checks", error: true, errorMessage: "Two contrast checks failed" }, { id: "publish", label: "Publish" }]} /></WideSpecimen>
          <WideSpecimen label="vertical · step content"><MagicStepper orientation="vertical" defaultActiveStep={1} steps={[{ id: "account", label: "Account details", description: "Name and work email", completed: true }, { id: "workspace", label: "Workspace settings", description: "Region and members" }, { id: "confirm", label: "Confirm", description: "Review and create" }]} renderStepContent={(step) => <Typography variant="body2">{step.description}</Typography>} /></WideSpecimen>
          <WideSpecimen label="disabled"><MagicStepper disabled defaultActiveStep={0} steps={[{ id: "one", label: "Draft" }, { id: "two", label: "Review" }]} /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicTabs") ? <ComponentSection name="MagicTabs" tier="Molecule" description="Tabs pair accessible tab strips with panels, icons, badges, lazy mounting, scrolling, and vertical orientation." snippet={`<MagicTabs items={releaseTabs} defaultActiveTabId="summary" variant="primary" />`}>
        <SpecimenGrid>
          <WideSpecimen label="primary · horizontal"><MagicTabs items={TABS} defaultActiveTabId="summary" /></WideSpecimen>
          <WideSpecimen label="secondary · lazy panels"><MagicTabs items={TABS} defaultActiveTabId="comments" variant="secondary" lazy /></WideSpecimen>
          <WideSpecimen label="vertical"><MagicTabs items={TABS} orientation="vertical" defaultActiveTabId="history" /></WideSpecimen>
          <WideSpecimen label="scrollable"><MagicTabs items={[...TABS, { id: "activity", label: "Activity", icon: "monitoring", content: "Recent release activity appears here." }, { id: "settings", label: "Settings", icon: "settings", content: "Manage release notifications and permissions." }]} scrollable /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}

      {show("MagicToast") ? <ComponentSection name="MagicToast" tier="Molecule" description="Toasts provide timely feedback with semantic severity, live-region behavior, six positions, actions, and optional auto-dismissal." snippet={`<MagicToast open={saved} severity="success" message="Changes saved" actionLabel="Undo" onClose={() => setSaved(false)} />`}>
        <SpecimenGrid>
          {(["info", "success", "warning", "error"] as const).map((severity) => <WideSpecimen key={severity} label={`inline · severity="${severity}"`}><MagicToast inline open duration={null} severity={severity} title={severity === "info" ? "Sync scheduled" : severity === "success" ? "Theme published" : severity === "warning" ? "Session expiring" : "Sync interrupted"} message={severity === "info" ? "Your components will update in five minutes." : severity === "success" ? "Connected teams can now update." : severity === "warning" ? "Save your changes before continuing." : "Your changes are safe locally."} dismissible={false} /></WideSpecimen>)}
          <WideSpecimen label="interactive viewport toast · persistent until dismissed"><ToastExample /></WideSpecimen>
        </SpecimenGrid>
      </ComponentSection> : null}
    </>
  );
}
