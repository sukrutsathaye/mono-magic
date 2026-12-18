<script lang="ts">
  import type { Snippet } from 'svelte';
  import * as UI from '../src/index';
  import source from './Gallery.svelte?raw';

  let query = $state('');
  let tier = $state('All');
  let dialog = $state(false);
  let toast = $state(false);
  let feedback = $state('Try a live example. No data leaves this page.');
  let email = $state('');
  let volume = $state(65);
  let notices = $state([
    { id: 'release', title: 'Release ready', message: 'Your preview passed review.', timestamp: '2m ago', severity: 'success' as const, read: false },
    { id: 'quota', title: 'Storage nearly full', message: 'Review your workspace storage.', timestamp: '1h ago', severity: 'warning' as const, critical: true, read: false },
  ]);
  const options = [{ value: 'design', label: 'Design' }, { value: 'engineering', label: 'Engineering' }, { value: 'archived', label: 'Archived', disabled: true }];
  const items = [{ id: 'brief', label: 'Brief', content: 'Agree on scope and success criteria.' }, { id: 'review', label: 'Review', content: 'Invite your team to review the work.' }, { id: 'locked', label: 'Archived', disabled: true }];
  const rows = [{ id: 'p1', name: 'Website refresh', owner: 'Avery', status: 'In review' }, { id: 'p2', name: 'Mobile onboarding', owner: 'Sam', status: 'Active' }, { id: 'p3', name: 'Token audit', owner: 'Jordan', status: 'Planned' }];
  const columns = [{ id: 'name', header: 'Project', accessorKey: 'name', sortable: true }, { id: 'owner', header: 'Owner', accessorKey: 'owner', sortable: true }, { id: 'status', header: 'Status', accessorKey: 'status' }] as const;
  const entries: { name: string; tier: string; detail: string; demo: Snippet }[] = [
    { name: 'MagicBadge', tier: 'Atoms', detail: 'Counts and status dots', demo: badge },
    { name: 'MagicButton', tier: 'Atoms', detail: 'Five variants, loading and disabled', demo: button },
    { name: 'MagicButtonToggle', tier: 'Atoms', detail: 'Single and multiple selection', demo: buttonToggle },
    { name: 'MagicCheckBox', tier: 'Atoms', detail: 'Checked, mixed and disabled', demo: checkBox },
    { name: 'MagicChip', tier: 'Atoms', detail: 'Selectable, removable and editable tags', demo: chip },
    { name: 'MagicProgressIndicator', tier: 'Atoms', detail: 'Determinate, buffer and spinner', demo: progress },
    { name: 'MagicRadioButton', tier: 'Atoms', detail: 'Plan selection and locked options', demo: radio },
    { name: 'MagicSlideToggle', tier: 'Atoms', detail: 'Preferences and disabled state', demo: slideToggle },
    { name: 'MagicSlider', tier: 'Atoms', detail: 'Live value and discrete range', demo: slider },
    { name: 'MagicTextInput', tier: 'Atoms', detail: 'Email, validation and read-only', demo: textInput },
    { name: 'MagicToolTip', tier: 'Atoms', detail: 'Hover or focus for contextual help', demo: toolTip },
    { name: 'MagicAccordion', tier: 'Molecules', detail: 'Multiple expansion and disabled panel', demo: accordion },
    { name: 'MagicAlert', tier: 'Molecules', detail: 'Four severities and three treatments', demo: alert },
    { name: 'MagicAvatar', tier: 'Molecules', detail: 'Initials, shapes and presence', demo: avatar },
    { name: 'MagicBreadcrumbs', tier: 'Molecules', detail: 'Collapsed navigation trail', demo: breadcrumbs },
    { name: 'MagicCard', tier: 'Molecules', detail: 'Raised and outlined project summaries', demo: card },
    { name: 'MagicDatePicker', tier: 'Molecules', detail: 'Clearable single date and date range', demo: datePicker },
    { name: 'MagicDialog', tier: 'Molecules', detail: 'Open, dismiss and confirm', demo: dialogDemo },
    { name: 'MagicFormField', tier: 'Molecules', detail: 'Composed label, hint and validation', demo: formField },
    { name: 'MagicListItem', tier: 'Molecules', detail: 'Selectable, metadata and disabled rows', demo: listItem },
    { name: 'MagicMenu', tier: 'Molecules', detail: 'Context actions with a locked item', demo: menu },
    { name: 'MagicPagination', tier: 'Molecules', detail: 'Page size and boundary navigation', demo: pagination },
    { name: 'MagicRating', tier: 'Molecules', detail: 'Interactive and read-only reviews', demo: rating },
    { name: 'MagicSearchBar', tier: 'Molecules', detail: 'Search, clear and loading', demo: searchBar },
    { name: 'MagicSelect', tier: 'Molecules', detail: 'Single and multiple departments', demo: select },
    { name: 'MagicStepper', tier: 'Molecules', detail: 'Horizontal and vertical workflows', demo: stepper },
    { name: 'MagicTabs', tier: 'Molecules', detail: 'Primary, secondary and vertical panels', demo: tabs },
    { name: 'MagicToast', tier: 'Molecules', detail: 'Triggered transient feedback', demo: toastDemo },
    { name: 'MagicAuthForm', tier: 'Organisms', detail: 'Sign in, sign up and password reset', demo: authForm },
    { name: 'MagicDataTable', tier: 'Organisms', detail: 'Sort, filter, select and paginate projects', demo: dataTable },
    { name: 'MagicNavbar', tier: 'Organisms', detail: 'Navigation, search and account menu', demo: navbar },
    { name: 'MagicNotificationFeed', tier: 'Organisms', detail: 'Filter, mark read and dismiss', demo: notificationFeed },
    { name: 'MagicShowcaseCatalog', tier: 'Organisms', detail: 'Searchable project catalog and metrics', demo: showcaseCatalog },
    { name: 'MagicSidebar', tier: 'Organisms', detail: 'Collapsible navigation and nested items', demo: sidebar },
  ];
  const filtered = $derived(entries.filter((entry) => (tier === 'All' || entry.tier === tier) && `${entry.name} ${entry.detail} ${entry.tier}`.toLowerCase().includes(query.trim().toLowerCase())));
  function usage(demo: Snippet): string {
    const entry = entries.find((item) => item.demo === demo)!;
    const names: Record<string, string> = { MagicProgressIndicator: 'progress', MagicRadioButton: 'radio', MagicDialog: 'dialogDemo', MagicToast: 'toastDemo' };
    const key = names[entry.name] ?? entry.name.slice(5, 6).toLowerCase() + entry.name.slice(6);
    return source.split(`{#snippet ${key}()}`)[1]?.split('\n{/snippet}')[0].trim().replaceAll('UI.', '') ?? '';
  }
</script>

<div class="panel space-y-4">
  <UI.MagicSearchBar id="gallery-search" ariaLabel="Search all components" placeholder="Search names, states or use cases…" bind:query />
  <div class="flex flex-wrap gap-2" role="group" aria-label="Component tier">
    {#each ['All', 'Atoms', 'Molecules', 'Organisms'] as group (group)}
      <UI.MagicButton label={group} size="sm" variant={tier === group ? 'filled' : 'outlined'} aria-pressed={tier === group} onclick={() => tier = group} />
    {/each}
  </div>
  <p class="muted" aria-live="polite">{filtered.length} of {entries.length} components · {feedback}</p>
  <p class="muted">Snippets omit the import from @mono-magic/svelte-tw. Demo data and local state are defined in showcase/Gallery.svelte.</p>
</div>
<div class="mt-6 grid min-w-0 gap-6">
  {#each filtered as entry (entry.name)}
    <section class="panel min-w-0" aria-label={entry.name}>
      <div class="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div><h2 class="text-xl font-semibold">{entry.name}</h2><p class="muted">{entry.detail}</p></div>
        <span class="tag">{entry.tier}</span>
      </div>
      <div class="demo space-y-4">{@render entry.demo()}</div>
      <details class="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700">
        <summary class="cursor-pointer text-sm font-medium">Usage snippet</summary>
        <pre class="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-100"><code>{usage(entry.demo)}</code></pre>
      </details>
    </section>
  {:else}
    <div class="panel"><h2>No matching components</h2><p class="muted">Try “disabled”, “navigation” or a component name.</p><UI.MagicButton label="Reset filters" onclick={() => { query = ''; tier = 'All'; }} /></div>
  {/each}
</div>

{#snippet badge()}
  <div class="flex gap-12 p-3"><UI.MagicBadge content={8}><span>Inbox</span></UI.MagicBadge><UI.MagicBadge color="success" description="Service online"><span>Workspace</span></UI.MagicBadge></div>
{/snippet}
{#snippet button()}
  <div class="flex flex-wrap gap-3">{#each ['filled', 'tonal', 'outlined', 'elevated', 'text'] as const as variant (variant)}<UI.MagicButton {variant} label={variant} onclick={() => feedback = `${variant} action selected`} />{/each}<UI.MagicButton label="Saving" loading /><UI.MagicButton label="Unavailable" disabled /></div>
{/snippet}
{#snippet buttonToggle()}
  <UI.MagicButtonToggle ariaLabel="Workspace view" {options} value="design" />
  <UI.MagicButtonToggle ariaLabel="Visible teams" {options} selectionMode="multiple" value={['design', 'engineering']} />
{/snippet}
{#snippet checkBox()}
  <UI.MagicCheckBox label="Email updates" checked /><UI.MagicCheckBox label="Some projects selected" indeterminate /><UI.MagicCheckBox label="Managed by your organization" disabled />
{/snippet}
{#snippet chip()}
  <UI.MagicChip chips={[{ id: 'ux', label: 'UX', selected: true }, { id: 'web', label: 'Web' }]} selectable multiple removable editable />
  <UI.MagicChip variant="input" ariaLabel="Add project tags" inputPlaceholder="Type a tag and press Enter" />
{/snippet}
{#snippet progress()}
  <UI.MagicProgressIndicator ariaLabel="Upload progress" value={65} /><UI.MagicProgressIndicator ariaLabel="Buffered preview" mode="buffer" value={35} bufferValue={75} /><UI.MagicProgressIndicator ariaLabel="Loading preview" type="spinner" mode="indeterminate" />
{/snippet}
{#snippet radio()}
  <UI.MagicRadioButton ariaLabel="Project team" {options} value="design" /><UI.MagicRadioButton ariaLabel="Locked team" {options} disabled value="engineering" />
{/snippet}
{#snippet slideToggle()}
  <UI.MagicSlideToggle label="Enable notifications" checked /><UI.MagicSlideToggle label="Organization security policy" checked disabled />
{/snippet}
{#snippet slider()}
  <p>Preview volume: {volume}%</p><UI.MagicSlider ariaLabel="Preview volume" bind:value={volume} /><UI.MagicSlider ariaLabel="Budget range" range discrete showTickMarks step={10} startValue={20} endValue={80} />
{/snippet}
{#snippet textInput()}
  <UI.MagicTextInput id="demo-email" label="Email" type="email" placeholder="avery@example.com" bind:value={email} /><UI.MagicTextInput id="demo-invalid" label="Project name" value="!" errorText="Use at least three characters." /><UI.MagicTextInput id="demo-readonly" label="Workspace ID" value="workspace-042" readOnly />
{/snippet}
{#snippet toolTip()}
  <UI.MagicToolTip label="Sharing permissions" message="Only invited teammates can access this project." /><UI.MagicToolTip label="Below placement" message="Contextual help supports keyboard focus too." position="below" />
{/snippet}
{#snippet accordion()}
  <UI.MagicAccordion {items} multiple defaultExpandedIds={['brief']} />
{/snippet}
{#snippet alert()}
  <UI.MagicAlert severity="info" title="Preview environment" message="Changes are local to this demo." dismissible /><UI.MagicAlert severity="success" variant="filled" message="Your project is ready for review." /><UI.MagicAlert severity="warning" variant="outlined" message="Storage is approaching its limit." /><UI.MagicAlert severity="error" message="The upload could not be completed." />
{/snippet}
{#snippet avatar()}
  <div class="flex gap-4"><UI.MagicAvatar name="Avery Morgan" status="online" /><UI.MagicAvatar name="Sam Lee" shape="rounded" color="secondary" status="busy" /><UI.MagicAvatar name="Jordan Park" shape="square" size="lg" status="offline" /></div>
{/snippet}
{#snippet breadcrumbs()}
  <UI.MagicBreadcrumbs items={[{ id: 'crumb-0', label: 'Workspace' }, { id: 'crumb-1', label: 'Projects' }, { id: 'crumb-2', label: 'Website' }, { id: 'crumb-3', label: 'Review' }]} maxItems={3} onitemclick={(item) => feedback = `Opened ${item.label}`} />
{/snippet}
{#snippet card()}
  <div class="grid gap-4 sm:grid-cols-2"><UI.MagicCard title="Website refresh" subtitle="Design · In review" content="A clearer, more welcoming product experience." /><UI.MagicCard appearance="outlined" title="Token audit" subtitle="Engineering · Planned" content="Align semantic roles across the workspace." /></div>
{/snippet}
{#snippet datePicker()}
  <UI.MagicDatePicker id="release-date" label="Release date" clearable /><UI.MagicDatePicker id="review-window" label="Review window" mode="range" />
{/snippet}
{#snippet dialogDemo()}
  <UI.MagicButton label="Review release" onclick={() => dialog = true} />
  <UI.MagicDialog bind:open={dialog} title="Publish this release?" content="Your teammates will be able to view the latest changes.">
    {#snippet footerSlot()}<UI.MagicButton label="Cancel" variant="text" onclick={() => dialog = false} /><UI.MagicButton label="Publish" onclick={() => { dialog = false; feedback = 'Release published locally.'; }} />{/snippet}
  </UI.MagicDialog>
{/snippet}
{#snippet formField()}
  <UI.MagicFormField label="Billing contact" controlId="billing-email" hint="We send receipts here." required><UI.MagicTextInput id="billing-email" ariaLabel="Billing contact" type="email" placeholder="billing@example.com" /></UI.MagicFormField>
  <UI.MagicFormField label="Workspace name" controlId="workspace-name" errorText="This name is already in use."><UI.MagicTextInput id="workspace-name" ariaLabel="Workspace name" value="magic" /></UI.MagicFormField>
{/snippet}
{#snippet listItem()}
  <UI.MagicListItem primaryText="Website refresh" secondaryText="Updated by Avery" trailingText="2m ago" interactive selectable /><UI.MagicListItem primaryText="Archived project" secondaryText="Read-only workspace" disabled />
{/snippet}
{#snippet menu()}
  <UI.MagicMenu triggerLabel="Project actions" {items} onitemclick={(item) => feedback = `Selected ${item.label}`} />
{/snippet}
{#snippet pagination()}
  <UI.MagicPagination totalItems={128} showFirstLast showTotalCount showPageSizeSelector /><UI.MagicPagination totalItems={30} variant="text" disabled />
{/snippet}
{#snippet rating()}
  <UI.MagicRating label="Rate this preview" defaultValue={4} showValue /><UI.MagicRating label="Team feedback" value={4.5} precision={0.5} readOnly reviewCount={28} />
{/snippet}
{#snippet searchBar()}
  <UI.MagicSearchBar id="project-search" ariaLabel="Find projects" placeholder="Find projects…" onsearch={(value) => feedback = `Searched projects for “${value}”`} /><UI.MagicSearchBar id="busy-search" ariaLabel="Searching archive" query="Archived" loading />
{/snippet}
{#snippet select()}
  <UI.MagicSelect id="project-team" label="Project team" {options} /><UI.MagicSelect id="collaborating-teams" label="Collaborating teams" {options} multiple value={['design']} />
{/snippet}
{#snippet stepper()}
  <UI.MagicStepper steps={items} /><UI.MagicStepper steps={items} orientation="vertical" linear />
{/snippet}
{#snippet tabs()}
  <UI.MagicTabs {items} /><UI.MagicTabs {items} variant="secondary" orientation="vertical" />
{/snippet}
{#snippet toastDemo()}
  <UI.MagicButton label="Show saved notification" onclick={() => toast = true} />
  <UI.MagicToast bind:open={toast} severity="success" title="Changes saved" message="Your preview is up to date." duration={4000} />
{/snippet}
{#snippet authForm()}
  <UI.MagicAuthForm subtitle="Demo only — use fictional credentials." onSubmit={() => feedback = 'Demo submitted. No authentication request was sent.'} />
{/snippet}
{#snippet dataTable()}
  <UI.MagicDataTable {columns} {rows} searchable selectable paginated pageSize={2} striped />
  <UI.MagicDataTable {columns} rows={[]} emptyMessage="No archived projects." dense />
{/snippet}
{#snippet navbar()}
  <UI.MagicNavbar brandTitle="Studio workspace" {items} searchable userName="Avery Morgan" notificationCount={2} userMenuItems={[{ id: 'profile', label: 'Profile' }, { id: 'sign-out', label: 'Sign out' }]} onNavigate={(item) => feedback = `Navigate to ${item.label}`} onNotificationClick={() => feedback = 'You have two unread notifications.'} />
{/snippet}
{#snippet notificationFeed()}
  <UI.MagicNotificationFeed items={notices} showClearAll onMarkRead={(id, read) => notices = notices.map((item) => item.id === id ? { ...item, read } : item)} onMarkAllRead={() => notices = notices.map((item) => ({ ...item, read: true }))} onDismiss={(id) => notices = notices.filter((item) => item.id !== id)} onClearAll={() => notices = []} />
{/snippet}
{#snippet showcaseCatalog()}
  <UI.MagicShowcaseCatalog title="Team projects" columns={2} items={[{ id: 'studio', title: 'Studio', category: 'Design', description: 'Shared patterns for product teams.', tags: ['Svelte', 'Tokens'], status: 'passing', metrics: [{ label: 'Review', value: 92, threshold: 80 }] }, { id: 'portal', title: 'Customer portal', category: 'Engineering', description: 'A new home for customer projects.', tags: ['Preview'], status: 'pending' }]} />
{/snippet}
{#snippet sidebar()}
  <div class="max-w-full overflow-x-auto"><UI.MagicSidebar headerTitle="Studio" showCollapseToggle items={[{ id: 'home', label: 'Home', icon: '⌂' }, { id: 'projects', label: 'Projects', icon: '▦', children: [{ id: 'active', label: 'Active projects' }, { id: 'archive', label: 'Archive', disabled: true }] }]} onSelect={(item) => feedback = `Opened ${item.label}`} /></div>
{/snippet}
