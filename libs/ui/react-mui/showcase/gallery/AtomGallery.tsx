import Box from "@mui/material/Box";
import {
  MagicBadge,
  MagicButton,
  MagicButtonToggle,
  MagicCheckBox,
  MagicChip,
  MagicProgressIndicator,
  MagicRadioButton,
  MagicSlideToggle,
  MagicSlider,
  MagicTextInput,
  MagicToolTip,
} from "../../src";
import { Specimen } from "../primitives";
import { ComponentSection, SpecimenGrid, WideSpecimen } from "./ComponentSection";
import { matchesComponent } from "./registry";

const VIEW_OPTIONS = [
  { value: "overview", label: "Overview", icon: "space_dashboard" },
  { value: "activity", label: "Activity", icon: "monitoring" },
  { value: "members", label: "Members", icon: "group" },
] as const;

export function AtomGallery({ query }: { query: string }) {
  const show = (name: string) => matchesComponent(name, query);
  return (
    <>
      {show("MagicBadge") ? (
        <ComponentSection name="MagicBadge" tier="Atom" description="Anchor a count or status dot to an icon, button, or other host while preserving an accessible description." snippet={`<MagicBadge content={4} color="error" description="4 unread notifications">\n  <MagicButton kind="icon" leadingIcon="notifications" ariaLabel="Notifications" />\n</MagicBadge>`}>
          <SpecimenGrid>
            <Specimen label="content · primary"><MagicBadge content={8} color="primary" description="8 unread messages"><MagicButton kind="icon" variant="tonal" leadingIcon="mail" ariaLabel="Messages" /></MagicBadge></Specimen>
            <Specimen label="content · error"><MagicBadge content="99+" color="error" description="More than 99 alerts"><MagicButton kind="icon" variant="tonal" leadingIcon="notifications" ariaLabel="Alerts" /></MagicBadge></Specimen>
            <Specimen label="dot · success"><MagicBadge color="success" description="Available"><MagicButton kind="icon" variant="tonal" leadingIcon="person" ariaLabel="Account status" /></MagicBadge></Specimen>
            <Specimen label="position · above before"><MagicBadge content={3} position="above before"><MagicButton kind="icon" variant="outlined" leadingIcon="shopping_bag" ariaLabel="Shopping bag" /></MagicBadge></Specimen>
            <Specimen label="position · below after"><MagicBadge content={3} position="below after" color="tertiary"><MagicButton kind="icon" variant="outlined" leadingIcon="star" ariaLabel="Saved items" /></MagicBadge></Specimen>
            <Specimen label="hidden and disabled"><MagicBadge content={3} hidden><MagicButton kind="icon" leadingIcon="mail" ariaLabel="No unread mail" /></MagicBadge><MagicBadge content={3} disabled><MagicButton kind="icon" leadingIcon="mail" ariaLabel="Mail disabled" /></MagicBadge></Specimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicButton") ? (
        <ComponentSection name="MagicButton" tier="Atom" description="One API covers filled, tonal, outlined, elevated, and text buttons plus icon and floating-action kinds." snippet={`<MagicButton variant="filled" color="primary" leadingIcon="save">\n  Save changes\n</MagicButton>\n<MagicButton loading loadingLabel="Saving…" />\n<MagicButton kind="icon" leadingIcon="edit" ariaLabel="Edit project" />`}>
          <SpecimenGrid>
            {(["filled", "tonal", "outlined", "elevated", "text"] as const).map((variant) => <Specimen key={variant} label={`variant="${variant}"`}><MagicButton variant={variant} label="Save changes" leadingIcon="save" /></Specimen>)}
            <Specimen label="focus-visible · tab or click to compare"><MagicButton label="Review release" slotProps={{ root: { autoFocus: true } }} /></Specimen>
            <Specimen label="loading"><MagicButton loading loadingLabel="Publishing…" label="Publish" /></Specimen>
            <Specimen label="disabled and disabledInteractive"><MagicButton disabled label="Disabled" /><MagicButton disabled disabledInteractive label="Focusable disabled" variant="outlined" /></Specimen>
            {(["default", "icon", "fab", "mini-fab", "extended-fab"] as const).map((kind) => <Specimen key={kind} label={`kind="${kind}"`}><MagicButton kind={kind} label={kind === "extended-fab" ? "New project" : kind === "icon" || kind === "fab" || kind === "mini-fab" ? "Create project" : "Create project"} leadingIcon="add" ariaLabel="Create project" variant={kind === "icon" ? "tonal" : "filled"} /></Specimen>)}
            {(["square", "rounded", "pill"] as const).map((shape) => <Specimen key={shape} label={`shape="${shape}"`}><MagicButton shape={shape} label="Schedule" variant="outlined" /></Specimen>)}
            <WideSpecimen label="sizes · xs through xl"><Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>{(["xs", "sm", "md", "lg", "xl"] as const).map((size) => <MagicButton key={size} size={size} label={size.toUpperCase()} variant="tonal" />)}</Box></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicButtonToggle") ? (
        <ComponentSection name="MagicButtonToggle" tier="Atom" description="Segmented controls support exclusive and multiple selections, icons, orientation, and standard or legacy treatments." snippet={`<MagicButtonToggle\n  options={[{ value: 'overview', label: 'Overview' }, { value: 'activity', label: 'Activity' }]}\n  defaultValue="overview"\n  selectionMode="single"\n/>`}>
          <SpecimenGrid>
            <WideSpecimen label="standard · single selection"><MagicButtonToggle options={VIEW_OPTIONS} defaultValue="overview" /></WideSpecimen>
            <WideSpecimen label="legacy · multiple selection"><MagicButtonToggle options={VIEW_OPTIONS} defaultValue={["overview", "activity"]} selectionMode="multiple" appearance="legacy" /></WideSpecimen>
            <WideSpecimen label="vertical"><MagicButtonToggle options={VIEW_OPTIONS} defaultValue="members" vertical /></WideSpecimen>
            <WideSpecimen label="disabled"><MagicButtonToggle options={VIEW_OPTIONS} defaultValue="overview" disabled /></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicCheckBox") ? (
        <ComponentSection name="MagicCheckBox" tier="Atom" description="Checkboxes support controlled and uncontrolled selection, mixed states, label placement, and nested task trees." snippet={`<MagicCheckBox label="Email me release updates" defaultChecked />\n<MagicCheckBox label="Select all" indeterminate />`}>
          <SpecimenGrid>
            <Specimen label="unchecked"><MagicCheckBox label="Email me release updates" /></Specimen>
            <Specimen label="checked"><MagicCheckBox label="Email me release updates" defaultChecked /></Specimen>
            <Specimen label="indeterminate"><MagicCheckBox label="Select some projects" indeterminate /></Specimen>
            <Specimen label="labelPosition before · required"><MagicCheckBox label="Accept workspace terms" labelPosition="before" required /></Specimen>
            <Specimen label="disabled"><MagicCheckBox label="Archived project" disabled defaultChecked /></Specimen>
            <WideSpecimen label="hierarchical tasks"><MagicCheckBox defaultTasks={[{ id: "release", name: "Release checklist", subtasks: [{ id: "tests", name: "Run accessibility checks", checked: true }, { id: "docs", name: "Publish release notes", checked: false }] }]} /></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicChip") ? (
        <ComponentSection name="MagicChip" tier="Atom" description="Chips cover static labels, selectable filters, editable tokens, and keyboard-reorderable sets." snippet={`<MagicChip\n  variant="selectable"\n  defaultChips={[{ id: 'design', label: 'Design', selected: true }, { id: 'code', label: 'Code' }]}\n/>`}>
          <SpecimenGrid>
            <WideSpecimen label="basic · icons"><MagicChip chips={[{ id: "ready", label: "Ready for review", leadingIcon: "check_circle" }, { id: "design", label: "Design", leadingIcon: "palette" }, { id: "react", label: "React 19" }]} /></WideSpecimen>
            <WideSpecimen label="selectable · multiple"><MagicChip variant="selectable" multiple defaultChips={[{ id: "design", label: "Design", selected: true }, { id: "engineering", label: "Engineering" }, { id: "research", label: "Research", selected: true }]} /></WideSpecimen>
            <WideSpecimen label="input · removable and editable"><MagicChip variant="input" editable inputPlaceholder="Add a project tag" defaultChips={[{ id: "q4", label: "Q4 launch", removable: true }, { id: "web", label: "Web", removable: true }]} /></WideSpecimen>
            <WideSpecimen label="draggable · keyboard reorder"><MagicChip variant="draggable" defaultChips={[{ id: "research", label: "Research" }, { id: "design", label: "Design" }, { id: "build", label: "Build" }]} /></WideSpecimen>
            <WideSpecimen label="vertical and disabled"><MagicChip orientation="vertical" disabled chips={[{ id: "one", label: "Archived" }, { id: "two", label: "Read only" }]} /></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicProgressIndicator") ? (
        <ComponentSection name="MagicProgressIndicator" tier="Atom" description="Linear and circular indicators expose determinate, indeterminate, buffer, and query modes with accessible values." snippet={`<MagicProgressIndicator type="bar" mode="determinate" value={68} ariaLabel="Upload progress" />\n<MagicProgressIndicator type="spinner" mode="indeterminate" />`}>
          <SpecimenGrid>
            <WideSpecimen label="bar · determinate 68%"><MagicProgressIndicator type="bar" mode="determinate" value={68} ariaLabel="Upload progress 68 percent" /></WideSpecimen>
            <WideSpecimen label="bar · buffer"><MagicProgressIndicator type="bar" mode="buffer" value={42} bufferValue={72} color="secondary" /></WideSpecimen>
            <WideSpecimen label="bar · indeterminate and query"><MagicProgressIndicator type="bar" mode="indeterminate" /><Box sx={{ mt: 2 }}><MagicProgressIndicator type="bar" mode="query" color="tertiary" /></Box></WideSpecimen>
            <Specimen label="spinner · determinate"><MagicProgressIndicator type="spinner" mode="determinate" value={75} /></Specimen>
            <Specimen label="spinner · indeterminate"><MagicProgressIndicator type="spinner" mode="indeterminate" color="success" /></Specimen>
            <Specimen label="custom diameter and stroke"><MagicProgressIndicator type="spinner" diameter={56} strokeWidth={6} color="warning" /></Specimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicRadioButton") ? (
        <ComponentSection name="MagicRadioButton" tier="Atom" description="Radio groups provide one explicit choice with horizontal or vertical layout and per-option disabling." snippet={`<MagicRadioButton\n  ariaLabel="Deployment region"\n  options={[{ value: 'eu', label: 'Europe' }, { value: 'us', label: 'United States' }]}\n  defaultValue="eu"\n/>`}>
          <SpecimenGrid>
            <WideSpecimen label="horizontal"><MagicRadioButton ariaLabel="Deployment region" options={[{ value: "eu", label: "Europe" }, { value: "us", label: "United States" }, { value: "asia", label: "Asia Pacific" }]} defaultValue="eu" /></WideSpecimen>
            <WideSpecimen label="vertical · per-option disabled"><MagicRadioButton vertical ariaLabel="Billing cadence" options={[{ value: "monthly", label: "Monthly" }, { value: "annual", label: "Annual — save 20%" }, { value: "enterprise", label: "Enterprise contract", disabled: true }]} defaultValue="annual" /></WideSpecimen>
            <WideSpecimen label="disabled group"><MagicRadioButton disabled options={[{ value: "yes", label: "Enable" }, { value: "no", label: "Disable" }]} defaultValue="no" /></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicSlideToggle") ? (
        <ComponentSection name="MagicSlideToggle" tier="Atom" description="Switches communicate immediate on/off settings with labels, optional icons, and semantic color intents." snippet={`<MagicSlideToggle label="Automatic backups" defaultChecked />\n<MagicSlideToggle label="Public workspace" labelPosition="before" />`}>
          <SpecimenGrid>
            <Specimen label="off"><MagicSlideToggle label="Automatic backups" /></Specimen>
            <Specimen label="on"><MagicSlideToggle label="Automatic backups" defaultChecked /></Specimen>
            <Specimen label="label before · hideIcon"><MagicSlideToggle label="Public workspace" labelPosition="before" hideIcon defaultChecked /></Specimen>
            <Specimen label="secondary color"><MagicSlideToggle label="Usage analytics" color="secondary" defaultChecked /></Specimen>
            <Specimen label="disabled"><MagicSlideToggle label="Managed by administrator" disabled /></Specimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicSlider") ? (
        <ComponentSection name="MagicSlider" tier="Atom" description="Single and dual-thumb sliders support steps, tick marks, formatted values, and shared density sizes." snippet={`<MagicSlider min={0} max={100} defaultValue={64} discrete showTickMarks />\n<MagicSlider range min={0} max={500} defaultStartValue={100} defaultEndValue={320} />`}>
          <SpecimenGrid>
            <WideSpecimen label="single · continuous"><Box sx={{ px: 1 }}><MagicSlider min={0} max={100} defaultValue={64} ariaLabel="Storage allocation" /></Box></WideSpecimen>
            <WideSpecimen label="discrete · ticks and formatted value"><Box sx={{ px: 1 }}><MagicSlider min={0} max={10} step={1} defaultValue={6} discrete showTickMarks displayWith={(value) => `${value} seats`} /></Box></WideSpecimen>
            <WideSpecimen label="range"><Box sx={{ px: 1 }}><MagicSlider range min={0} max={500} defaultStartValue={100} defaultEndValue={320} discrete displayWith={(value) => `$${value}`} /></Box></WideSpecimen>
            <WideSpecimen label="disabled"><MagicSlider min={0} max={100} defaultValue={40} disabled /></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicTextInput") ? (
        <ComponentSection name="MagicTextInput" tier="Atom" description="A deliberately bare input atom. Pair it with MagicFormField for labels, hints, and complete validation presentation." snippet={`<MagicTextInput ariaLabel="Project name" placeholder="e.g. Apollo redesign" />\n<MagicTextInput type="email" invalid defaultValue="maya@example" />`}>
          <SpecimenGrid>
            <WideSpecimen label="default · controlled or uncontrolled"><MagicTextInput ariaLabel="Project name" placeholder="e.g. Apollo redesign" /></WideSpecimen>
            <WideSpecimen label="email · autocomplete"><MagicTextInput type="email" autoComplete="email" ariaLabel="Work email" defaultValue="maya@northstar.studio" /></WideSpecimen>
            <WideSpecimen label="invalid · error state"><MagicTextInput type="email" invalid ariaLabel="Work email with error" defaultValue="maya@example" /></WideSpecimen>
            <WideSpecimen label="readOnly"><MagicTextInput readOnly ariaLabel="Workspace identifier" defaultValue="northstar-design" /></WideSpecimen>
            <WideSpecimen label="disabled"><MagicTextInput disabled ariaLabel="Archived workspace" defaultValue="archive-2025" /></WideSpecimen>
            <WideSpecimen label="sizes · small and large"><MagicTextInput size="sm" ariaLabel="Small input" placeholder="Small" /><Box sx={{ mt: 1 }}><MagicTextInput size="lg" ariaLabel="Large input" placeholder="Large" /></Box></WideSpecimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}

      {show("MagicToolTip") ? (
        <ComponentSection name="MagicToolTip" tier="Atom" description="Tooltips provide concise supplemental hints on hover, keyboard focus, or configured touch gestures." snippet={`<MagicToolTip message="Copy share link" position="above">\n  <MagicButton kind="icon" leadingIcon="link" ariaLabel="Copy share link" />\n</MagicToolTip>`}>
          <SpecimenGrid>
            {(["above", "below", "left", "right"] as const).map((position) => <Specimen key={position} label={`position="${position}" · hover or focus`}><MagicToolTip message={`Tooltip placed ${position}`} position={position}><MagicButton kind="icon" variant="outlined" leadingIcon="help" ariaLabel={`Show ${position} tooltip`} /></MagicToolTip></Specimen>)}
            <Specimen label="fallback trigger"><MagicToolTip message="Save your current changes" label="Save" /></Specimen>
            <Specimen label="disabled"><MagicToolTip message="Unavailable while archived" disabled><MagicButton label="Archived" disabled /></MagicToolTip></Specimen>
          </SpecimenGrid>
        </ComponentSection>
      ) : null}
    </>
  );
}
