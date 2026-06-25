# SVARdatagrid

Mendix pluggable widget that wraps the [SVAR React Grid](https://svar.dev/react/datagrid/) and provides a feature-rich data grid for Mendix applications.

**Author:** Luch Klooster — Convent Systems  
**Version:** 1.0.0  
**Platform:** Mendix Web (pluggable widget, offline-capable)  
**Category:** Data containers

---

## Features

| Category | Capabilities |
| --- | --- |
| **Display** | Attribute, dynamic text, or custom content per column |
| **Sorting** | Single and multi-column sorting; sort marks optional |
| **Filtering** | Text with operator selector (Contains, Starts with, Ends with, =, ≠, >, ≥, <, ≤), numeric with operator selector (=, ≠, >, ≥, <, ≤), date picker, date range, richselect (boolean/enum) per column |
| **Editing** | Inline cells: text editor, date picker, richselect (automatic for enum); Ctrl+Z undo optional |
| **Selection** | None / Single / Multi; Row or Checkbox style; selected rows automatically available as object or list to nanoflows/microflows in the toolbar; automatic startup selection |
| **Pagination** | Client-side pagination; position and alignment configurable; page size adjustable in the grid |
| **Aggregates** | Count (`#`), Sum (`∑`), Average (`⌀`) in footer per column |
| **Row order** | Drag-and-drop reordering with external `JA_ReorderRows` Java action (part of ConventCommons) |
| **Column management** | Width resize, hide columns via column picker, pinned columns left/right |
| **Export** | CSV, Excel, and print via built-in toolbar buttons |
| **Themes** | Willow (light), Willow Dark, Material |
| **Config persistence** | Filter, sort, width, and visibility state saved to a Mendix attribute as JSON |

---

## Installation

1. Copy `conventsystems.SVARdatagrid.mpk` to the `widgets/` folder of your Mendix project.
2. Synchronize the project in Mendix Studio Pro (F4 / **App > Synchronize App Directory**).
3. The widget appears under **Toolbox > Data containers > SVAR Data Grid**.
4. Drag the **SVAR Data Grid** widget from the toolbox onto a page.

---

## Properties

### Data source

| Property | Type | Description |
| --- | --- | --- |
| **Datasource** | ListValue | The list entity that supplies the rows. |

---

### Columns

Each column is configured separately. Add columns via **Edit columns**.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| **Show content as** | Enum | `attribute` | `attribute` – value directly from entity; `dynamicText` – expression; `customContent` – widget. |
| **XPath name** | String | | Attribute name for use in the actions `JS_SVAR_BuildXPath` / `JA_SVAR_BuildXPath`. Enter as `"ModuleName.EntityName/AttributeName"` or just `"AttributeName"`. |
| **Attribute** | ListAttributeValue | | The Mendix attribute; required unless custom content. |
| **Header** | String | | Column header text. |
| **Width** | Integer | `150` | Width in pixels; `0` = automatic. |
| **Dynamic text** | TextTemplate | | Text expression per row (active when Show = Dynamic text). |
| **Custom content** | Widgets | | Widget(s) per row, e.g. buttons (active when Show = Custom content). |
| **Sortable** | Boolean | `false` | Enable or disable column sorting. |
| **Resizable** | Boolean | `true` | Enable or disable column width resizing. |
| **Freeze** | Enum | `none` | Pin column: `none`, `left`, `right`. |
| **Flex grow** | Boolean | `false` | Column fills remaining width. |
| **Vertical header** | Boolean | `false` | Rotate header 90°. |
| **Alignment** | Enum | `auto` | Align cell content: `auto`, `left`, `center`, `right`. Auto = right for numbers/dates, centered for boolean, left otherwise. |
| **Decimal places** | Integer | `-1` | Decimal places for numbers; `-1` = default. |
| **Currency symbol** | String | | Currency symbol placed before the number (e.g. `€`). |
| **Date format** | String | | Date display format, e.g. `dd-MM-yyyy` or `dd-MM-yyyy HH:mm`. Empty = locale default. |
| **Aggregate function** | Enum | `none` | Footer calculation: `none`, `count` (`#`), `sum` (`∑`), `average` (`⌀`). Requires **Show footer**. |
| **Display style** | Enum | `default` | `default` = text/number; `progressBar` = progress bar (0–100). |
| **Header filter** | Enum | `none` | Filter input below column header: `none`, `text`, `datepicker`, `daterange`. Boolean and enum automatically get a richselect dropdown. |
| **Editor** | Enum | `none` | Inline cell editor: `none`, `text`, `datepicker`. Enum attributes automatically get a richselect. |
| **On cell edited** | ListActionValue | | Action in the context of the row after saving a cell edit. |

---

### Row selection

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| **Selection mode** | SelectionValue | `None` | `None` = no selection. `Single` = one row at a time. `Multi` = multiple rows (Ctrl/Shift). Also determines how the selection is exposed to nanoflows/microflows: Single as an object, Multi as a list. |
| **Selection style** | Enum | `row` | Visible when Selection mode ≠ None. `row` = click a row to select it. `checkbox` = checkbox column per row. |
| **On row selected** | ListActionValue | | Action on selection change; fires in the context of the (last) selected row. |
| **Auto-select row on startup** | Integer | `0` | Automatically select this row (1-based) on load. `0` = none. Fires **On row selected** if configured. |
| **On row click** | ListActionValue | | Action on row click (independent of selection). |

---

### Behavior

| Property | Type | Description |
| --- | --- | --- |
| **Toolbar widgets** | Widgets | Custom buttons or content in the toolbar, to the left of the built-in buttons. |
| **Empty placeholder** | String | Text shown when the datasource returns no rows. |
| **Show filter controls** | Boolean | Show/hide filter row button and clear-filters button in the toolbar. |
| **Show column picker** | Boolean | Column picker button in the toolbar for showing/hiding columns. |
| **Show export buttons** | Boolean | CSV, Excel, and print buttons in the toolbar. |

---

### Row reordering

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| **Enable row reorder** | Boolean | `false` | Shows a drag handle column that allows rows to be dragged. |
| **On row reordered** | ListActionValue | | Action in the context of the moved row after dropping. Call `JA_ReorderRows` here to update the sort-order attribute. |
| **Reorder target row ID** | Attribute (String) | | String attribute that receives the Mendix ID of the row now *below* the moved row after each drag. Empty when the row is dragged to the last position. Use this as the `SuccessorId` parameter in `JA_ReorderRows`. |

---

### Personalization

| Property | Type | Description |
| --- | --- | --- |
| **Configuration attribute** | Attribute (unlimited String) | Mendix attribute in which the grid configuration is stored as JSON. Wrap the widget in a Data view to be able to link an attribute. |
| **On configuration change** | ActionValue | Action after updating the configuration (e.g. to commit the object). |

#### Configuration JSON format

The widget stores its full state as JSON in the **Configuration attribute**.

```json
{
  "filtersVisible": true,
  "hiddenColumns":  ["attr_aad_14"],
  "columnWidths":   { "13": 150 },
  "sortState":      { "13": { "order": "asc", "index": 0 } },
  "filters":        { "attr_aad_13": "contains|smith", "attr_aad_14": ">=|100" },
  "columnMeta":     { "13": { "xpathName": "Name", "type": "String" } }
}
```

Key observations:

- **`filters` keys** are raw Mendix attribute IDs (e.g. `attr_aad_13`). The companion actions convert these to stable numeric keys internally via `getStableKey()`.
- **`sortState`, `columnMeta`, `hiddenColumns`, `columnWidths` keys** use the stable numeric suffix of the attribute ID (e.g. `"13"`).
- **Filter values** use the `op|value` pipe format, e.g. `"contains|smith"`, `">=|100"`, `"<|50"`.

`columnMeta` is automatically populated from the column configuration and enables server-side filter processing via the included Java/JavaScript actions.

---

### Pagination

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| **Enable pagination** | Boolean | `false` | Activate pagination. |
| **Page size** | Integer | `20` | Default rows per page; the user can change this per session via the dropdown in the pagination bar. |
| **Position** | Enum | `below` | Page navigation above or below the grid. |
| **Alignment** | Enum | `left` | Alignment of the navigation controls: `left`, `center`, `right`. |

---

### Appearance

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| **Grid height** | Integer | `400` | Height in pixels. |
| **Grid width** | Integer | `0` | Width in pixels; `0` = 100% of the container width. |
| **Theme** | Enum | `willow` | `willow` (light), `willowDark` (dark), `material`. |
| **Show header** | Boolean | `true` | Show column headers. |
| **Show footer** | Boolean | `false` | Show footer (aggregates). |
| **Sort marks** | Boolean | `true` | Sort direction arrows in column headers. |
| **Row striping** | Boolean | `false` | Alternating row color. |
| **Auto row height** | Boolean | `false` | Adjust row height to content; useful for custom content or multi-line text. |

---

### Editing

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| **Enable undo / redo** | Boolean | `false` | Ctrl+Z / Ctrl+Y for undoing and redoing inline cell edits. |

---

## Included actions ([ConventCommons module](https://marketplace.mendix.com/link/component/253866))
The [ConventCommons module](https://marketplace.mendix.com/link/component/253866) ships JS and Java actions that translate the grid's saved configuration into server-side queries. All column-to-attribute mappings are read from the `columnMeta` block embedded in the config JSON — no separate mapping is needed.

### JavaScript actions

| Action | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `JS_SVAR_BuildXPath` | `entityName`, `gridConfigJSON`, `returnFullXPath` | `String` | Builds an XPath string from the active filters. Set `returnFullXPath = true` for `//Entity[constraints]`, `false` for `[constraints]` only (e.g. for XPath Marketplace module). |
| `JS_SVAR_BuildSortJSON` | `gridConfigJSON` | `String` | Returns a JSON sort array `[["AttributeName","asc"],...]` based on `sortState`. |
| `JS_SVAR_GetObjectsFromGridConfig` | `returnObjectType`, `gridConfigJSON` | `List<MxObject>` | Retrieves objects via `mx.data.get` with filters and sorting from the grid configuration in one call. |
| `JS_SVAR_GetFilteredObjects` | `returnObjectType`, `xPathConstraint` | `List<MxObject>` | Retrieves objects via an XPath constraint string or a full grid config JSON. When `xPathConstraint` starts with `{` it is parsed as a grid config and the constraint is built automatically. |

### Java actions

| Action | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `JA_SVAR_BuildXPath` | `EntityName`, `GridConfigJSON`, `ReturnFullXPath` | `String` | Server-side equivalent of `JS_SVAR_BuildXPath`. |
| `JA_SVAR_BuildSortJSON` | `GridConfigJSON` | `String` | Server-side equivalent of `JS_SVAR_BuildSortJSON`. |
| `JA_SVAR_GetObjectsFromGridConfig` | `ReturnObjectType`, `GridConfigJSON` | `List<IMendixObject>` | Server-side equivalent of `JS_SVAR_GetObjectsFromGridConfig`. |
| `JA_SVAR_GetFilteredObjects` | `ReturnObjectType`, `XPathConstraint` | `List<IMendixObject>` | Server-side equivalent of `JS_SVAR_GetFilteredObjects`. Also accepts a full grid config JSON as `XPathConstraint`. |
| `JA_ReorderRows` | `ObjectType`, `SortAttribute`, `MovedObject`, `SuccessorId`, `XPathConstraint` | `Boolean` | Renumbers the sort-order attribute of all objects so that the dragged row ends up in the correct position. See [Usage: row reordering](#usage-row-reordering). |

---

## Usage: export to Excel via microflow

A common use case is server-side export based on the current grid state:

1. Save the grid configuration to an entity attribute via **Configuration attribute** + **On configuration change**.
2. In a microflow, call `JA_SVAR_GetObjectsFromGridConfig` with `ReturnObjectType` = `"MyModule.MyEntity"` and `GridConfigJSON` = the saved attribute.
3. Process the returned list with the Community Commons `ExportToExcel` action or a similar module.

---

## Usage: row reordering

The widget supports drag-and-drop reordering via a drag handle column. `JA_ReorderRows` then recalculates the sort-order attribute in the database.

### Requirements

1. Add an Integer or Long attribute to the entity, e.g. `SortOrder`.
2. Ensure the datasource sorts by `SortOrder` ascending.
3. Add a String attribute (without maximum length) to a helper entity (e.g. the page context entity), e.g. `ReorderTargetId`.

### Configuration in Studio Pro

| Widget property | Value |
| --- | --- |
| **Enable row reorder** | `true` |
| **Reorder target row ID** | Link to `ReorderTargetId` |
| **On row reordered** | Microflow `ACT_ReorderRow` (see below) |

### Microflow ACT_ReorderRow

The microflow receives `$currentObject` (the moved row) and reads `ReorderTargetId` from the context:

1. Call `JA_ReorderRows`:
   - `ObjectType` = `"MyModule.MyEntity"`
   - `SortAttribute` = `"SortOrder"`
   - `MovedObject` = `$currentObject`
   - `SuccessorId` = value of `ReorderTargetId` (empty = moved to the end)
   - `XPathConstraint` = optional XPath constraint, e.g. `[MyAssociation = '[%CurrentObject%]']`
2. Refresh the datasource (e.g. via Refresh object or a datasource microflow).

`JA_ReorderRows` reorders all objects in memory, renumbers `SortOrder` (step 10, 20, 30, …) and commits only the changed objects.

---

## Filter value syntax

Text and numeric columns show an operator dropdown next to the input field. The selected operator and value are stored internally as `op|value` (e.g. `contains|smith` or `>=|100`).

### Text columns

| Operator | Example | XPath fragment |
| --- | --- | --- |
| Contains | `smith` | `contains(lower-case(Attr), lower-case('smith'))` |
| Starts with | `jan` | `starts-with(lower-case(Attr), lower-case('jan'))` |
| Ends with | `bv` | `ends-with(lower-case(Attr), lower-case('bv'))` |
| = | `exact` | `Attr = 'exact'` |
| ≠ | `exact` | `Attr != 'exact'` |
| > | `a` | `Attr > 'a'` |
| >= | `a` | `Attr >= 'a'` |
| < | `z` | `Attr < 'z'` |
| <= | `z` | `Attr <= 'z'` |

### Numeric columns (Integer, Long, Decimal)

| Operator | Example | XPath fragment |
| --- | --- | --- |
| = | `100` | `Attr = 100` |
| ≠ | `100` | `Attr != 100` |
| > | `10` | `Attr > 10` |
| >= | `10` | `Attr >= 10` |
| < | `50` | `Attr < 50` |
| <= | `50` | `Attr <= 50` |

### Other column types

| Input | Result |
| --- | --- |
| `true` / `false` | `Attr = true` / `Attr = false` (via richselect) |
| Enum value | `Attr = 'value'` (via richselect) |
| Date picker | `Attr >= 'date' and Attr < 'date+1day'` |
| Date range | `Attr >= 'from' and Attr <= 'to'` |

---

## License

Apache V2 – ConventSystems B.V.
