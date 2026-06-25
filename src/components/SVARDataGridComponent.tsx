import { CSSProperties, FC, ReactElement, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Grid, Willow, WillowDark, Material } from "@svar-ui/react-grid";
import "@svar-ui/react-grid/all.css";
import { ObjectItem, ListAttributeValue, ListActionValue, ListWidgetValue, ListExpressionValue, EditableValue, ActionValue, SelectionSingleValue, SelectionMultiValue } from "mendix";
import { Big } from "big.js";
import { SelectionCheckboxCell } from "./SelectionCheckboxCell";
import { useStore } from "@svar-ui/lib-react";
import type { ICellProps, IColumn } from "@svar-ui/react-grid";

const EMPTY_FILTER_VALUES: Record<string, any> = {};
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 200];

// ─── icon helper ─────────────────────────────────────────────────────────────

const Ico: FC<{ d: string | string[] }> = ({ d }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor"
        viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0 }}>
        {(Array.isArray(d) ? d : [d]).map((p, i) => <path key={i} d={p} />)}
    </svg>
);

// Bootstrap Icons SVG paths
const BI_FUNNEL = "M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z";
const BI_FUNNEL_X = [
    "M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z",
    "M10.5 12.796V7.683l-1 1.25V12.5l1 .296zm-8.298-5.5 1.988 2.485 5.811-7.26-.994-.795-4.806 6.008-.39-.487zm-1.54 1.338L.5 9.5v.5h.5l3 1 .5-.5V7.5L3 6.5l-.5.5v3.5l-.338-.162z"
];
const BI_X_LG = "M1.293 1.293a1 1 0 0 1 1.414 0L8 6.586l5.293-5.293a1 1 0 1 1 1.414 1.414L9.414 8l5.293 5.293a1 1 0 0 1-1.414 1.414L8 9.414l-5.293 5.293a1 1 0 0 1-1.414-1.414L6.586 8 1.293 2.707a1 1 0 0 1 0-1.414z";
const BI_COLUMNS = "M1 0h2v16H1V0zm6 0h2v16H7V0zm6 0h2v16h-2V0z";
const BI_DOWNLOAD = [
    ".5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z",
    "M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708z"
];
const BI_PRINTER = [
    "M2.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z",
    "M5 1a2 2 0 0 0-2 2v2H2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V3a2 2 0 0 0-2-2H5zM4 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H4V3zm1 5a2 2 0 0 0-2 2v1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v-1a2 2 0 0 0-2-2H5zm7 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1z"
];

export type ShowContentAs    = "attribute" | "dynamicText" | "customContent";
export type FreezeType       = "none" | "left" | "right";
export type ThemeType        = "willow" | "willowDark" | "material";
export type SelectionMode    = "none" | "single" | "multi";
export type SelectionStyle   = "row" | "checkbox";
export type EditorType       = "none" | "text" | "datepicker";
export type FilterType       = "none" | "text" | "datepicker" | "daterange";
export type AlignmentType    = "auto" | "left" | "center" | "right";
export type AggregateFunction = "none" | "sum" | "count" | "average";
export type DisplayStyle     = "default" | "progressBar";
export type PaginationPosition  = "above" | "below";
export type PaginationAlignment = "left" | "center" | "right";

export interface ColumnConfig {
    columnKey: string;
    showContentAs: ShowContentAs;
    xpathName: string;
    attribute?: ListAttributeValue<string | Big | Date | boolean>;
    dynamicText?: ListExpressionValue<string>;
    content?: ListWidgetValue;
    header: string;
    width: number;
    sortable: boolean;
    resizable: boolean;
    freeze: FreezeType;
    flexgrow: boolean;
    editorType: EditorType;
    filterType: FilterType;
    onCellEditAction?: ListActionValue;
    alignment: AlignmentType;
    decimalPlaces: number;
    currencySymbol: string;
    dateFormat: string;
    verticalHeader: boolean;
    aggregateFunction: AggregateFunction;
    displayStyle: DisplayStyle;
}

interface SVARDataGridComponentProps {
    rows: ObjectItem[];
    columns: ColumnConfig[];
    gridHeight: number;
    gridWidth?: number;
    theme: ThemeType;
    enableHeader: boolean;
    enableFooter: boolean;
    sortMarks: boolean;
    autoRowHeight: boolean;
    enableUndo: boolean;
    selectionStyle: SelectionStyle;
    itemSelection?: SelectionSingleValue | SelectionMultiValue;
    onRowSelectAction?: ListActionValue;
    autoSelectRow: number;
    onRowClickAction?: ListActionValue;
    emptyPlaceholder: string;
    showFilterControls: boolean;
    showColumnPicker: boolean;
    showExportControls: boolean;
    enableRowReorder: boolean;
    onRowReorderAction?: ListActionValue;
    reorderTargetIdAttribute?: EditableValue<string>;
    toolbarWidgets?: ReactNode;
    configAttribute?: EditableValue<string>;
    onConfigChangeAction?: ActionValue;
    enablePagination: boolean;
    pageSize: number;
    paginationPosition: PaginationPosition;
    paginationAlignment: PaginationAlignment;
    rowStriping: boolean;
    className?: string;
    style?: CSSProperties;
    isLoading: boolean;
}

// ─── personalization helpers ──────────────────────────────────────────────────

function getStableKey(columnKey: string): string {
    if (columnKey.startsWith("__")) return columnKey;
    const m = columnKey.match(/_(\d+)$/);
    return m ? m[1] : columnKey;
}

// ─── formatting ───────────────────────────────────────────────────────────────

function formatDateValue(date: Date, format: string): string {
    if (!format) return date.toLocaleDateString();
    const pad = (n: number) => String(n).padStart(2, "0");
    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const monthAbbr  = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const dayNames   = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const dayAbbr    = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    return format.replace(/EEEE|E|MMMM|MMM|MM|M|LLLL|LLL|LL|L|yyyy|YYYY|yy|dd|d|HH|H|hh|h|mm|m|ss|s|a/g, token => {
        switch (token) {
            case "EEEE": return dayNames[date.getDay()];
            case "E":    return dayAbbr[date.getDay()];
            case "MMMM": case "LLLL": return monthNames[date.getMonth()];
            case "MMM":  case "LLL":  return monthAbbr[date.getMonth()];
            case "MM":   case "LL":   return pad(date.getMonth() + 1);
            case "M":    case "L":    return String(date.getMonth() + 1);
            case "yyyy": case "YYYY": return String(date.getFullYear());
            case "yy":   return pad(date.getFullYear() % 100);
            case "dd":   return pad(date.getDate());
            case "d":    return String(date.getDate());
            case "HH":   return pad(date.getHours());
            case "H":    return String(date.getHours());
            case "hh":   return pad(date.getHours() % 12 || 12);
            case "h":    return String(date.getHours() % 12 || 12);
            case "mm":   return pad(date.getMinutes());
            case "m":    return String(date.getMinutes());
            case "ss":   return pad(date.getSeconds());
            case "s":    return String(date.getSeconds());
            case "a":    return date.getHours() < 12 ? "AM" : "PM";
            default:     return token;
        }
    });
}

function formatNumericValue(value: number, decimalPlaces: number, currencySymbol: string): string {
    const formatted = decimalPlaces >= 0
        ? value.toFixed(decimalPlaces)
        : String(parseFloat(value.toFixed(4)));
    return currencySymbol ? `${currencySymbol} ${formatted}` : formatted;
}

function computeFooterValues(cols: ColumnConfig[], data: Record<string, unknown>[]): Record<string, string> {
    const result: Record<string, string> = {};
    for (const col of cols) {
        if (col.aggregateFunction === "none") continue;
        const values = data.map(row => row[col.columnKey]);
        if (col.aggregateFunction === "count") {
            result[col.columnKey] = `# ${values.filter(v => v != null && v !== "").length}`;
        } else {
            const nums = values
                .map(v => (v instanceof Date ? NaN : typeof v === "number" ? v : parseFloat(String(v))))
                .filter((n): n is number => !isNaN(n));
            if (col.aggregateFunction === "sum") {
                result[col.columnKey] = `∑ ${formatNumericValue(nums.reduce((a, b) => a + b, 0), col.decimalPlaces, col.currencySymbol)}`;
            } else if (col.aggregateFunction === "average") {
                const avg = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
                result[col.columnKey] = `⌀ ${formatNumericValue(avg, col.decimalPlaces >= 0 ? col.decimalPlaces : 2, col.currencySymbol)}`;
            }
        }
    }
    return result;
}

function resolveAlignmentClass(col: ColumnConfig): string {
    if (col.alignment !== "auto") return col.alignment === "left" ? "" : `svar-cell-${col.alignment}`;
    const t = col.attribute?.type;
    if (!t) return "";
    if (t === "Integer" || t === "Long" || t === "Decimal" || t === "AutoNumber" || t === "DateTime") return "svar-cell-right";
    if (t === "Boolean") return "svar-cell-center";
    return "";
}

// ─── operator filter helpers ──────────────────────────────────────────────────

const STRING_OPS_SVAR = ["contains", "startsWith", "endsWith", "=", "!=", ">", ">=", "<", "<="] as const;
const NUMERIC_OPS_SVAR = ["=", "!=", ">", ">=", "<", "<="] as const;

function parseSvarOpFilter(stored: unknown, isNumeric: boolean): { op: string; val: string } {
    const f = typeof stored === "string" ? stored : "";
    const idx = f.indexOf("|");
    if (idx > 0) {
        const maybeOp = f.slice(0, idx);
        const ops: readonly string[] = isNumeric ? NUMERIC_OPS_SVAR : STRING_OPS_SVAR;
        if (ops.includes(maybeOp as any)) return { op: maybeOp, val: f.slice(idx + 1) };
    }
    if (isNumeric) {
        const m = f.match(/^(>=|<=|!=|>|<|=)\s*(-?\d+(?:[.,]\d+)?)$/);
        if (m) return { op: m[1], val: m[2] };
    }
    return { op: isNumeric ? "=" : "contains", val: f };
}

const StringOperatorFilterCell: FC<ICellProps> = ({ api, column }) => {
    const colId = (column as IColumn).id as string;
    const filterValues = (useStore(api as any, "filterValues") as Record<string, any>) ?? {};
    const stored = filterValues[colId] ?? "";
    const { op, val } = parseSvarOpFilter(stored, false);
    const [localVal, setLocalVal] = useState(val);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const ownChangeRef = useRef(false);

    useEffect(() => {
        // Skip sync-back if this change came from our own debounce, or if the user
        // is still mid-typing (timer pending) — avoids resetting the input one character
        // early when a data-refresh fires between keystrokes.
        if (ownChangeRef.current) { ownChangeRef.current = false; return; }
        if (timerRef.current !== null) return;
        setLocalVal(parseSvarOpFilter(stored, false).val);
    }, [stored]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleOpChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newOp = e.target.value;
        if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
        ownChangeRef.current = true;
        api.exec("filter-rows", { key: colId, value: `${newOp}|${localVal}` });
    };

    const handleValChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = e.target.value;
        setLocalVal(newVal);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            timerRef.current = null;
            ownChangeRef.current = true;
            api.exec("filter-rows", { key: colId, value: newVal ? `${op}|${newVal}` : "" });
        }, 500);
    };

    return (
        <div className="svar-op-filter">
            <select className="svar-op-filter__op" value={op} onChange={handleOpChange}>
                <option value="contains">Contains</option>
                <option value="startsWith">Starts with</option>
                <option value="endsWith">Ends with</option>
                <option value="=">Equal</option>
                <option value="!=">Not equal</option>
                <option value=">">Greater than</option>
                <option value=">=">&ge;</option>
                <option value="<">Smaller than</option>
                <option value="<=">&le;</option>
            </select>
            <input type="text" className="svar-op-filter__input" value={localVal}
                placeholder="Filter…" onChange={handleValChange} />
        </div>
    );
};

const NumericOperatorFilterCell: FC<ICellProps> = ({ api, column }) => {
    const colId = (column as IColumn).id as string;
    const filterValues = (useStore(api as any, "filterValues") as Record<string, any>) ?? {};
    const stored = filterValues[colId] ?? "";
    const { op, val } = parseSvarOpFilter(stored, true);
    const [localVal, setLocalVal] = useState(val);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const ownChangeRef = useRef(false);

    useEffect(() => {
        if (ownChangeRef.current) { ownChangeRef.current = false; return; }
        if (timerRef.current !== null) return;
        setLocalVal(parseSvarOpFilter(stored, true).val);
    }, [stored]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleOpChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newOp = e.target.value;
        if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
        ownChangeRef.current = true;
        api.exec("filter-rows", { key: colId, value: `${newOp}|${localVal}` });
    };

    const handleValChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = e.target.value;
        setLocalVal(newVal);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            timerRef.current = null;
            ownChangeRef.current = true;
            api.exec("filter-rows", { key: colId, value: newVal ? `${op}|${newVal}` : "" });
        }, 500);
    };

    return (
        <div className="svar-op-filter">
            <select className="svar-op-filter__op svar-op-filter__op--numeric" value={op} onChange={handleOpChange}>
                <option value="=">=</option>
                <option value="!=">≠</option>
                <option value=">">&gt;</option>
                <option value=">=">&ge;</option>
                <option value="<">&lt;</option>
                <option value="<=">&le;</option>
            </select>
            <input type="text" className="svar-op-filter__input" value={localVal}
                placeholder="value" onChange={handleValChange} />
        </div>
    );
};

// ─── filter matching ──────────────────────────────────────────────────────────

function matchesFilter(filterValue: string, attrType: string, rawValue: unknown, displayValue: string): boolean {
    const f = filterValue.trim();
    if (!f) return true;
    if (attrType === "Boolean") return ((rawValue === true || rawValue === "true") ? "true" : "false") === f.toLowerCase();
    if (attrType === "Integer" || attrType === "Long" || attrType === "Decimal" || attrType === "AutoNumber") {
        const pipeIdx = f.indexOf("|");
        if (pipeIdx > 0) {
            const op = f.slice(0, pipeIdx);
            const num = parseFloat(f.slice(pipeIdx + 1).replace(",", "."));
            const cn = rawValue != null ? parseFloat(String(rawValue)) : NaN;
            if (!isNaN(cn) && !isNaN(num)) {
                if (op === ">")  return cn > num;
                if (op === ">=") return cn >= num;
                if (op === "<")  return cn < num;
                if (op === "<=") return cn <= num;
                if (op === "=")  return cn === num;
                if (op === "!=") return cn !== num;
            }
            return false;
        }
        const m = f.match(/^(>=|<=|>|<|=)\s*(-?\d+(?:[.,]\d+)?)$/);
        if (m) {
            const op = m[1]; const num = parseFloat(m[2].replace(",", "."));
            const cn = rawValue != null ? parseFloat(String(rawValue)) : NaN;
            if (isNaN(cn) || isNaN(num)) return false;
            if (op === ">")  return cn > num;
            if (op === ">=") return cn >= num;
            if (op === "<")  return cn < num;
            if (op === "<=") return cn <= num;
            if (op === "=")  return cn === num;
        }
        return false;
    }
    const pipeIdx = f.indexOf("|");
    if (pipeIdx > 0) {
        const op = f.slice(0, pipeIdx);
        const val = f.slice(pipeIdx + 1).toLowerCase();
        const cell = displayValue.toLowerCase();
        if (op === "contains")   return cell.includes(val);
        if (op === "startsWith") return cell.startsWith(val);
        if (op === "endsWith")   return cell.endsWith(val);
        if (op === "=")          return cell === val;
        if (op === "!=")         return cell !== val;
        if (op === ">")          return cell > val;
        if (op === ">=")         return cell >= val;
        if (op === "<")          return cell < val;
        if (op === "<=")         return cell <= val;
    }
    return displayValue.toLowerCase().includes(f.toLowerCase());
}

// ─── export helpers ───────────────────────────────────────────────────────────

function downloadBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function formatCellForExport(value: unknown, col: ColumnConfig): string {
    if (value == null || value === "") return "";
    if (value instanceof Date) return formatDateValue(value, col.dateFormat);
    if (typeof value === "number") return formatNumericValue(value, col.decimalPlaces, col.currencySymbol);
    if (typeof value === "boolean") return value ? "true" : "false";
    return String(value);
}

function getExportCols(columns: ColumnConfig[], hiddenCols: Set<string>): ColumnConfig[] {
    return columns.filter(c => !hiddenCols.has(c.columnKey) && c.showContentAs !== "customContent");
}

function exportCSV(columns: ColumnConfig[], hiddenCols: Set<string>, data: Record<string, unknown>[]): void {
    const cols = getExportCols(columns, hiddenCols);
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [
        cols.map(c => q(c.header)).join(","),
        ...data.map(row => cols.map(col => q(formatCellForExport(row[col.columnKey], col))).join(","))
    ];
    downloadBlob(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" }), "export.csv");
}

function exportPdf(columns: ColumnConfig[], hiddenCols: Set<string>, data: Record<string, unknown>[]): void {
    const cols = getExportCols(columns, hiddenCols);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const headerRow = `<tr>${cols.map(c => `<th>${esc(c.header)}</th>`).join("")}</tr>`;
    const dataRows = data.map(row =>
        `<tr>${cols.map(col => `<td>${esc(formatCellForExport(row[col.columnKey], col))}</td>`).join("")}</tr>`
    ).join("");
    const html = [
        `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Export</title>`,
        `<style>`,
        `body{font-family:Arial,sans-serif;font-size:12px;margin:16px}`,
        `table{border-collapse:collapse;width:100%}`,
        `th,td{border:1px solid #ccc;padding:4px 8px;text-align:left;white-space:nowrap}`,
        `th{background:#f0f0f0;font-weight:700}`,
        `tr:nth-child(even) td{background:#f9f9f9}`,
        `@media print{@page{margin:1cm}body{margin:0}}`,
        `</style></head><body>`,
        `<table><thead>${headerRow}</thead><tbody>${dataRows}</tbody></table>`,
        `<script>window.onload=function(){window.print();}<\/script>`,
        `</body></html>`
    ].join("");
    const win = window.open("", "_blank");
    if (win) { win.document.write(html); win.document.close(); }
}

function exportExcel(columns: ColumnConfig[], hiddenCols: Set<string>, data: Record<string, unknown>[]): void {
    const cols = getExportCols(columns, hiddenCols);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const cell = (v: string, type: "String" | "Number" = "String") =>
        `<Cell><Data ss:Type="${type}">${esc(v)}</Data></Cell>`;

    const dataRows = data.map(row =>
        `<Row>${cols.map(col => {
            const raw = row[col.columnKey];
            const isNum = typeof raw === "number";
            return cell(formatCellForExport(raw, col), isNum ? "Number" : "String");
        }).join("")}</Row>`
    ).join("");

    const xml = [
        `<?xml version="1.0" encoding="UTF-8"?>`,
        `<?mso-application progid="Excel.Sheet"?>`,
        `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"`,
        ` xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">`,
        `<Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>`,
        `<Worksheet ss:Name="Sheet1"><Table>`,
        `<Row>${cols.map(c => `<Cell ss:StyleID="h"><Data ss:Type="String">${esc(c.header)}</Data></Cell>`).join("")}</Row>`,
        dataRows,
        `</Table></Worksheet></Workbook>`
    ].join("");

    downloadBlob(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" }), "export.xls");
}

// ─── module-level stable cell components ─────────────────────────────────────

const BooleanCell: FC<ICellProps> = ({ row, column }) => {
    const raw = row[(column as IColumn).id as string];
    const checked = raw === true || raw === "true";
    return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
            <input type="checkbox" checked={checked} readOnly style={{ pointerEvents: "none", cursor: "default", margin: 0 }} />
        </div>
    );
};

const DateRangeCell: FC<ICellProps & { cell: any }> = ({ api, column }) => {
    const colId = (column as IColumn).id as string;
    const filterValues = (useStore(api as any, "filterValues") as Record<string, any>) ?? {};
    const stored  = filterValues[colId];
    const isRange = stored != null && typeof stored === "object";
    const fromVal = isRange ? (stored.from ?? "") : "";
    const toVal   = isRange ? (stored.to   ?? "") : "";
    return (
        <div className="svar-daterange-cell">
            <input type="date" className="svar-daterange-input" value={fromVal} title="From"
                onChange={e => api.exec("filter-rows", { key: colId, value: { from: e.target.value, to: toVal } })} />
            <span className="svar-daterange-sep">–</span>
            <input type="date" className="svar-daterange-input" value={toVal} title="To"
                onChange={e => api.exec("filter-rows", { key: colId, value: { from: fromVal, to: e.target.value } })} />
        </div>
    );
};

// ─── column builder ───────────────────────────────────────────────────────────

function sortColumnsByFreeze(columns: ColumnConfig[]): ColumnConfig[] {
    return [
        ...columns.filter(c => c.freeze === "left"),
        ...columns.filter(c => c.freeze !== "left" && c.freeze !== "right"),
        ...columns.filter(c => c.freeze === "right"),
    ];
}

interface BuildResult { cols: object[]; splitLeft: number; }

// Returns true only when SVAR's internal _columns has an active filter component for
// the given column key. SVAR's exec("filter-rows") is async and rejects when there is
// no filter config, so we guard every filter-rows call with this check.
function svarColHasFilter(store: any, key: string): boolean {
    const cols: any[] | undefined = store?.getState?.()?._columns;
    if (!Array.isArray(cols)) return false;
    const col = cols.find((c: any) => c.id === key);
    return Array.isArray(col?.header) && col.header.some((h: any) => h?.filter);
}

function buildSvarColumns(
    columns: ColumnConfig[],
    selectionMode: SelectionMode,
    selectionStyle: SelectionStyle,
    filtersVisible: boolean,
    hiddenCols: Set<string>,
    footerValues: Record<string, string>,
    restoredWidths: Record<string, number>,
    customCellMap: Map<string, FC<ICellProps>>,
    enableRowReorder: boolean,
    enumDisplayMaps: Map<string, Map<string, string>>
): BuildResult {
    const sorted    = sortColumnsByFreeze(columns);
    const leftCount = sorted.filter(c => c.freeze === "left" && !hiddenCols.has(c.columnKey)).length;
    const hasCheckbox = selectionMode !== "none" && selectionStyle === "checkbox";
    const splitLeft = leftCount + (hasCheckbox ? 1 : 0) + (enableRowReorder ? 1 : 0);

    const dataCols = sorted.map(col => {
        const attrType  = col.attribute?.type ?? "String";
        const isNumeric = attrType === "Integer" || attrType === "Long" || attrType === "Decimal" || attrType === "AutoNumber";
        const isDate    = attrType === "DateTime";
        const isBool    = attrType === "Boolean";
        const isEnum    = attrType === "Enum";
        const isCustom  = col.showContentAs === "customContent";

        const svarCol: Record<string, unknown> = {
            id:     col.columnKey,
            sort:   col.sortable,
            resize: col.resizable,
            hidden: hiddenCols.has(col.columnKey)
        };

        if (isCustom) {
            const cc = customCellMap.get(col.columnKey);
            if (cc) svarCol.cell = cc;
        } else if (col.displayStyle === "progressBar" && isNumeric) {
            const { decimalPlaces, currencySymbol } = col;
            svarCol.cell = function ProgressBar({ row, column: svarColumn }: ICellProps) {
                const raw = (row as any)[(svarColumn as IColumn).id as string];
                const v   = typeof raw === "number" ? raw : parseFloat(String(raw ?? 0));
                const pct = Math.min(100, Math.max(0, isNaN(v) ? 0 : v));
                return (
                    <div className="svar-cell-progress">
                        <div className="svar-cell-progress__track">
                            <div className="svar-cell-progress__fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="svar-cell-progress__label">
                            {formatNumericValue(v, decimalPlaces, currencySymbol)}
                        </span>
                    </div>
                );
            };
        } else if (isBool) {
            svarCol.cell = BooleanCell;
        } else if (isNumeric) {
            const { decimalPlaces, currencySymbol } = col;
            svarCol.template = (value: unknown) =>
                value == null || value === "" ? "" : formatNumericValue(Number(value), decimalPlaces, currencySymbol);
        } else if (isDate) {
            const { dateFormat } = col;
            svarCol.template = (value: unknown) =>
                value instanceof Date ? formatDateValue(value, dateFormat) : "";
        } else if (isEnum) {
            const displayMap = enumDisplayMaps.get(col.columnKey);
            svarCol.template = (value: unknown) => {
                const k = String(value ?? "");
                return displayMap?.get(k) ?? k;
            };
        }

        const restoredW = restoredWidths[getStableKey(col.columnKey)];
        if (restoredW)              svarCol.width = restoredW;
        else if (col.flexgrow)      svarCol.flexgrow = 1;
        else if (col.width > 0)     svarCol.width = col.width;

        if (col.editorType !== "none" && !isCustom) {
            if (isBool && col.editorType === "text") {
                svarCol.editor = "richselect";
                svarCol.options = [{ id: "true", label: "Yes" }, { id: "false", label: "No" }];
            } else if (isEnum && col.editorType === "text") {
                const universe = (col.attribute?.universe ?? []) as string[];
                const displayMap = enumDisplayMaps.get(col.columnKey);
                svarCol.editor = "richselect";
                svarCol.options = universe.map(v => ({ id: v, label: displayMap?.get(v) ?? v }));
            } else {
                svarCol.editor = col.editorType;
            }
        }

        const headerTitle = col.verticalHeader ? { text: col.header, vertical: true } : col.header;
        if (col.filterType !== "none") {
            // Always include the filter row so svarColumns never changes structure when
            // filtersVisible toggles. SVAR calculates header height from the `height`
            // property — setting height:0 collapses the row with no layout gap. Without
            // this, toggling filtersVisible changes headers from string → array, which
            // triggers SVAR's structural column reconciliation and crashes on undefined
            // column entries (the "Cannot read properties of undefined (reading 'header')"
            // errors at startup).
            const filterRow = buildFilterRow(col, attrType, isNumeric, isBool, isEnum, enumDisplayMaps.get(col.columnKey));
            svarCol.header = [headerTitle, filtersVisible ? filterRow : { height: 0 }];
        } else {
            svarCol.header = col.verticalHeader ? [headerTitle] : col.header;
        }

        const footerText = footerValues[col.columnKey];
        if (footerText !== undefined) {
            svarCol.footer = { text: footerText, css: "svar-footer-aggregate" };
        }

        return svarCol;
    });

    let cols: object[];
    const checkboxCol = hasCheckbox
        ? { id: "__checkbox", width: 40, resize: false, cell: SelectionCheckboxCell }
        : null;
    const dragCol = enableRowReorder
        ? { id: "__drag", width: 32, resize: false, draggable: true, header: "" }
        : null;

    cols = [
        ...(dragCol    ? [dragCol]    : []),
        ...(checkboxCol ? [checkboxCol] : []),
        ...dataCols
    ];
    return { cols, splitLeft };
}

function buildFilterRow(col: ColumnConfig, attrType: string, isNumeric: boolean, isBool: boolean, isEnum: boolean, enumDisplayMap?: Map<string, string>): object {
    if (isBool) return { filter: { type: "richselect", config: {
        options: [{ id: "true", label: "✓ True" }, { id: "false", label: "✗ False" }],
        handler: (cv: unknown, fv: unknown) => !fv || ((cv === true || cv === "true") ? "true" : "false") === String(fv)
    }}};
    if (isEnum) {
        const universe = (col.attribute?.universe ?? []) as string[];
        return { filter: { type: "richselect", config: {
            options: universe.map(v => ({ id: v, label: enumDisplayMap?.get(v) ?? v })),
            handler: (cv: unknown, fv: unknown) => !fv || String(cv ?? "") === String(fv)
        }}};
    }
    if (col.filterType === "daterange") return { cell: DateRangeCell, filter: { type: "text", config: {
        handler: (cv: unknown, fv: unknown) => {
            if (!fv || typeof fv !== "object") return true;
            const { from, to } = fv as { from?: string; to?: string };
            if (!from && !to) return true;
            if (!(cv instanceof Date)) return true;
            if (from) { const fd = new Date(from + "T00:00:00"); if (!isNaN(fd.getTime()) && cv < fd) return false; }
            if (to)   { const td = new Date(to   + "T23:59:59"); if (!isNaN(td.getTime()) && cv > td) return false; }
            return true;
        }
    }}};
    if (col.filterType === "datepicker") return { filter: { type: "datepicker", config: {
        handler: (cv: unknown, fv: unknown) => {
            if (!fv) return true;
            const fd = fv instanceof Date ? fv : new Date(String(fv));
            if (!(cv instanceof Date) || isNaN(fd.getTime())) return true;
            return cv.toDateString() === fd.toDateString();
        }
    }}};
    if (isNumeric) {
        return { cell: NumericOperatorFilterCell, filter: { type: "text", config: {
            handler: (cv: unknown, fv: unknown) => {
                const f = String(fv ?? "").trim();
                if (!f) return true;
                return matchesFilter(f, attrType, cv, String(cv ?? ""));
            }
        }}};
    }
    const { dateFormat } = col;
    return { cell: StringOperatorFilterCell, filter: { type: "text", config: {
        handler: (cv: unknown, fv: unknown) => {
            const f = String(fv ?? "").trim();
            if (!f) return true;
            const disp = cv instanceof Date ? formatDateValue(cv, dateFormat) : String(cv ?? "");
            return matchesFilter(f, attrType, cv, disp);
        }
    }}};
}

// ─── theme wrapper ────────────────────────────────────────────────────────────

function ThemeWrapper({ theme, children }: { theme: ThemeType; children: ReactNode }): ReactElement {
    if (theme === "willowDark") return <WillowDark>{children}</WillowDark>;
    if (theme === "material")   return <Material>{children}</Material>;
    return <Willow>{children}</Willow>;
}

// ─── main component ───────────────────────────────────────────────────────────

export function SVARDataGridComponent(props: SVARDataGridComponentProps): ReactElement {
    const {
        rows, columns, gridHeight, gridWidth, theme,
        enableHeader, enableFooter, sortMarks, autoRowHeight, enableUndo, selectionStyle,
        itemSelection, onRowSelectAction, autoSelectRow, onRowClickAction,
        emptyPlaceholder, showFilterControls, showColumnPicker, showExportControls,
        toolbarWidgets, configAttribute, onConfigChangeAction,
        enablePagination, pageSize: pageSizeProp,
        paginationPosition, paginationAlignment,
        rowStriping,
        enableRowReorder, onRowReorderAction, reorderTargetIdAttribute,
        className, style, isLoading
    } = props;

    const selectionMode: SelectionMode = !itemSelection ? "none"
        : itemSelection.type === "Single" ? "single"
        : "multi";

    const apiRef     = useRef<any>(null);
    const rowsRef    = useRef(rows);
    rowsRef.current  = rows;
    const columnsRef = useRef(columns);
    columnsRef.current = columns;

    const [filtersVisible, setFiltersVisible] = useState(false);
    const [hiddenCols, setHiddenCols]         = useState<Set<string>>(new Set());
    const [colPickerOpen, setColPickerOpen]   = useState(false);
    const [currentPage, setCurrentPage]       = useState(1);
    const [pageSizeState, setPageSizeState]   = useState(pageSizeProp ?? 20);

    const itemSelectionRef = useRef(itemSelection);
    itemSelectionRef.current = itemSelection;
    const enforcingSingleSelectionRef = useRef(false);
    const onRowReorderActionRef = useRef(onRowReorderAction);
    onRowReorderActionRef.current = onRowReorderAction;
    const reorderTargetIdAttributeRef = useRef(reorderTargetIdAttribute);
    reorderTargetIdAttributeRef.current = reorderTargetIdAttribute;
    const onRowClickActionRef = useRef(onRowClickAction);
    onRowClickActionRef.current = onRowClickAction;

    // When a row is selected while a cell editor is open, the row-click action is parked
    // here instead of firing immediately. onUpdateCell drains it after setValue succeeds,
    // preventing the nanoflow from marking EditableValue as readOnly too early.
    const pendingRowClickRef = useRef<{ item: ObjectItem } | null>(null);

    // Auto-select: fires once when the requested row index becomes available.
    const autoSelectAppliedRef = useRef(false);
    const autoSelectRowRef     = useRef(autoSelectRow);
    autoSelectRowRef.current   = autoSelectRow;

    // ── Personalization refs ──────────────────────────────────────────────────
    const configAttributeRef      = useRef(configAttribute);
    configAttributeRef.current    = configAttribute;
    const onConfigChangeActionRef = useRef(onConfigChangeAction);
    onConfigChangeActionRef.current = onConfigChangeAction;
    const hiddenColsRef     = useRef(hiddenCols);
    hiddenColsRef.current   = hiddenCols;
    const filtersVisibleRef = useRef(filtersVisible);
    filtersVisibleRef.current = filtersVisible;
    const widthsRef       = useRef<Record<string, number>>({});
    const sortRef         = useRef<Record<string, { order: string; index?: number }>>({});
    const filterValuesRef = useRef<Record<string, unknown>>({});
    const [restoredWidths, setRestoredWidths] = useState<Record<string, number>>({});
    const configAppliedRef    = useRef(false);
    const configJustLoadedRef = useRef(false);
    const reInitInProgressRef = useRef(false);
    const applyingConfigRef   = useRef(false); // true while a config-restore filter apply is in flight
    const ownStoreUpdateRef   = useRef(false);  // true while we are calling store.setState ourselves
    const rawConfigValue: string | undefined =
        configAttribute?.status === "available" ? (configAttribute.value ?? "") : undefined;

    // ── Load config ───────────────────────────────────────────────────────────
    useEffect(() => {
        if (configAppliedRef.current || rawConfigValue === undefined) return;
        // Don't lock the gate on an empty value — on a cold start the attribute can be
        // briefly available-but-empty before the real JSON arrives from the DB.
        if (!rawConfigValue) return;
        configAppliedRef.current = configJustLoadedRef.current = true;
        try {
            const cfg = JSON.parse(rawConfigValue);
            const stableToId = new Map<string, string>();
            for (const col of columnsRef.current) stableToId.set(getStableKey(col.columnKey), col.columnKey);
            if (cfg.filtersVisible != null)  setFiltersVisible(Boolean(cfg.filtersVisible));
            if (Array.isArray(cfg.hiddenColumns)) {
                const valid = (cfg.hiddenColumns as string[]).map(k => stableToId.get(k)).filter(Boolean) as string[];
                if (valid.length > 0) setHiddenCols(new Set(valid));
            }
            if (cfg.columnWidths && typeof cfg.columnWidths === "object") {
                setRestoredWidths(cfg.columnWidths as Record<string, number>);
                widthsRef.current = cfg.columnWidths as Record<string, number>;
            }
            if (cfg.sortState && typeof cfg.sortState === "object") {
                sortRef.current = cfg.sortState as Record<string, { order: string; index?: number }>;
            }
            if (cfg.filters && typeof cfg.filters === "object") {
                filterValuesRef.current = cfg.filters as Record<string, unknown>;
            }
            // initGrid (child effect) always fires before this effect (parent effect).
            // The API is therefore ready but ran with empty refs — apply sort + filters now.
            const api = apiRef.current;
            if (api) {
                if (Object.keys(sortRef.current).length > 0) {
                    const sortEntries = Object.entries(sortRef.current)
                        .sort(([, a], [, b]) => (a.index ?? 999) - (b.index ?? 999));
                    for (let i = 0; i < sortEntries.length; i++) {
                        const [sk, { order }] = sortEntries[i];
                        const colId = stableToId.get(sk);
                        if (colId) {
                            try { api.exec("sort-rows", { key: colId, order, add: i > 0 }); } catch { /* column not ready */ }
                        }
                    }
                }
                if (Object.keys(filterValuesRef.current).length > 0) {
                    // Snapshot NOW before any intermediate SVAR events can clear the ref.
                    // Set applyingConfigRef synchronously so that any filter-rows events SVAR
                    // fires during the upcoming re-render (column rebuild) skip overwriting the
                    // ref and skip saveConfig (which would corrupt the saved state).
                    const savedFilters = { ...filterValuesRef.current };
                    const dataStore = (api as any).getStores?.()?.data;
                    applyingConfigRef.current = true;
                    setTimeout(() => {
                        for (const [key, value] of Object.entries(savedFilters)) {
                            if (value !== "" && value !== null && value !== undefined) {
                                // exec("filter-rows") is async; skip columns whose filter config
                                // isn't active yet — store.init will re-apply when columns update.
                                if (!svarColHasFilter(dataStore, key)) continue;
                                api.exec("filter-rows", { key, value }).catch(() => {});
                            }
                        }
                        applyingConfigRef.current = false;
                    }, 0);
                }
            }
        } catch { /* invalid JSON */ }
    }, [rawConfigValue]);

    // ── Save config ───────────────────────────────────────────────────────────
    const saveConfig = useCallback(() => {
        const attr = configAttributeRef.current;
        if (!attr || attr.status !== "available") return;
        const stableHidden = [...hiddenColsRef.current].map(k => getStableKey(k));
        const stableSort: Record<string, any> = {};
        for (const [k, v] of Object.entries(sortRef.current)) stableSort[getStableKey(k)] = v;
        const stableFilters: Record<string, string> = {};
        for (const [k, v] of Object.entries(filterValuesRef.current)) {
            if (v !== null && v !== undefined && v !== "") stableFilters[k] = String(v);
        }
        const columnMeta: Record<string, { xpathName: string; type: string }> = {};
        for (const col of columnsRef.current) {
            if (col.xpathName && col.attribute) {
                columnMeta[getStableKey(col.columnKey)] = { xpathName: col.xpathName, type: col.attribute.type as string };
            }
        }
        const json = JSON.stringify({
            filtersVisible: filtersVisibleRef.current,
            hiddenColumns:  stableHidden,
            columnWidths:   widthsRef.current,
            sortState:      stableSort,
            filters:        stableFilters,
            ...(Object.keys(columnMeta).length > 0 && { columnMeta })
        });
        if (attr.value === json) return;
        try { attr.setValue(json); } catch { return; }
        const a = onConfigChangeActionRef.current;
        if (a?.canExecute) a.execute();
    }, []);

    useEffect(() => {
        if (configJustLoadedRef.current) { configJustLoadedRef.current = false; return; }
        if (!configAppliedRef.current) return;
        saveConfig();
    }, [filtersVisible, hiddenCols, saveConfig]);

    // Auto-select: select the n-th row (1-based) once, as soon as rows arrive and the grid API is ready.
    useEffect(() => {
        if (autoSelectAppliedRef.current) return;
        const n = autoSelectRowRef.current;
        if (n <= 0 || rows.length < n || !apiRef.current) return;

        autoSelectAppliedRef.current = true;
        const targetRow = rows[n - 1];
        setTimeout(() => {
            if (!apiRef.current) return;
            apiRef.current.exec("select-row", { id: targetRow.id });
            applyMendixSelection([targetRow]);
            if (onRowSelectAction) onRowSelectAction.get(targetRow).execute?.();
        }, 0);
    }, [rows, onRowSelectAction]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Column picker outside-click ───────────────────────────────────────────
    const colPickerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!colPickerOpen) return;
        const h = (e: MouseEvent) => {
            if (colPickerRef.current && !colPickerRef.current.contains(e.target as Node)) setColPickerOpen(false);
        };
        document.addEventListener("mousedown", h);
        return () => document.removeEventListener("mousedown", h);
    }, [colPickerOpen]);

    // ── Alignment class map ───────────────────────────────────────────────────
    // Column alignment is Studio Pro config — doesn't change at runtime without redeploy.
    const alignmentMap = useMemo(() => {
        const map = new Map<string, string>();
        for (const col of columnsRef.current) { const c = resolveAlignmentClass(col); if (c) map.set(col.columnKey, c); }
        return map;
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const columnStyleFn = useCallback((column: { id: string }): string => {
        const cls: string[] = [];
        if (column.id === "__checkbox") cls.push("svar-checkbox-col");
        const a = alignmentMap.get(column.id);
        if (a) cls.push(a);
        return cls.join(" ");
    }, [alignmentMap]);

    // ── Custom content cell components ────────────────────────────────────────
    // Custom content column structure is Studio Pro config — stable at runtime.
    // The content ListWidgetValue reference is stable; .get(item) always returns fresh content.
    const customCellMap = useMemo(() => {
        const map = new Map<string, FC<ICellProps>>();
        for (const col of columnsRef.current) {
            if (col.showContentAs !== "customContent" || !col.content) continue;
            const content = col.content;
            const rRef    = rowsRef;
            map.set(col.columnKey, function CustomContent({ row }: ICellProps) {
                const item = rRef.current.find(r => r.id === (row as any).id);
                if (!item) return null as any;
                return <div className="svar-custom-content-cell">{content.get(item) as any}</div>;
            });
        }
        return map;
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Enum display value mapping ────────────────────────────────────────────
    const enumDisplayMaps = useMemo(() => {
        const maps = new Map<string, Map<string, string>>();
        for (const col of columnsRef.current) {
            if (col.attribute?.type !== "Enum") continue;
            const map = new Map<string, string>();
            for (const item of rows) {
                const ev = col.attribute.get(item);
                const key = String(ev.value ?? "");
                if (key && !map.has(key)) map.set(key, ev.displayValue || key);
            }
            maps.set(col.columnKey, map);
        }
        return maps;
    }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Data ──────────────────────────────────────────────────────────────────
    const svarData = useMemo(() => {
        const cols = columnsRef.current; // stable ref — column definitions never change at runtime
        return rows.map(item => {
            const obj: Record<string, unknown> = { id: item.id };
            for (const col of cols) {
                if (col.showContentAs === "attribute" && col.attribute) {
                    const ev  = col.attribute.get(item);
                    const raw = ev.value;
                    if (raw instanceof Date)           obj[col.columnKey] = raw;
                    else if (raw instanceof Big)       obj[col.columnKey] = raw.toNumber();
                    else if (typeof raw === "boolean") obj[col.columnKey] = String(raw); // "true"/"false" — SVAR richselect needs string ids to fire update-cell correctly
                    else if (col.attribute.type === "Enum") obj[col.columnKey] = String(ev.value ?? "");
                    else obj[col.columnKey] = raw != null ? String(raw) : "";
                } else if (col.showContentAs === "dynamicText" && col.dynamicText) {
                    obj[col.columnKey] = col.dynamicText.get(item).value ?? "";
                } else {
                    obj[col.columnKey] = "";
                }
            }
            return obj;
        });
    }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps

    // Set by the open-editor event; cleared (consumed) by onUpdateCell.
    // Gates onUpdateCell so the action only fires when a cell was actually opened and changed.
    const editingCellRef = useRef<{ id: string; column: string; initialValue: unknown } | null>(null);

    // After a drag-reorder, hold the SVAR-ordered IDs so that when Mendix refreshes
    // rows (possibly in original sort order), we re-apply the user's drag order.
    const reorderedIdsRef = useRef<string[] | null>(null);

    // Effective data passed to Grid: svarData re-sorted by drag order when present.
    const gridData = useMemo(() => {
        const ids = reorderedIdsRef.current;
        if (!ids) return svarData;
        const map = new Map(svarData.map(r => [String(r.id), r]));
        const ordered = ids.map(id => map.get(id)).filter(Boolean) as typeof svarData;
        const knownSet = new Set(ids);
        const extra = svarData.filter(r => !knownSet.has(String(r.id)));
        return ordered.length > 0 ? [...ordered, ...extra] : svarData;
    }, [svarData]); // reorderedIdsRef is a ref — intentionally not in deps

    // Always-current ref so callbacks never capture stale gridData
    const svarDataRef = useRef(gridData);
    svarDataRef.current = gridData;

    // ── Filtered IDs tracking (drives aggregates + pagination) ────────────────
    const allFilteredIdsRef = useRef<string[] | null>(null);
    const [allFilteredIds, setAllFilteredIds] = useState<string[] | null>(null);

    useEffect(() => {
        allFilteredIdsRef.current = null;
        setAllFilteredIds(null);
        setCurrentPage(1);
        if (!enablePagination) return;
        // The synchronous filter-rows handler will have already set allFilteredIdsRef.current
        // to the new filtered IDs (if SVAR re-filtered after the data change) before this
        // timeout fires.  Pass the ref value so pagination stays on the filtered subset; if
        // no filter is active it will be null, which shows all rows on page 1.
        const t = setTimeout(() => applyPageRef.current(1, allFilteredIdsRef.current), 0);
        return () => clearTimeout(t);
    }, [svarData, enablePagination]);

    // ── Footer aggregates (over the currently-filtered dataset) ───────────────
    // Use a string key instead of allFilteredIds reference so aggregateData stays
    // stable when SVAR re-emits filter-rows with the same IDs in a new array (which
    // it does after our footer store.setState goes through SVAR's async filter route).
    const allFilteredIdsKey = allFilteredIds !== null ? allFilteredIds.join("\x00") : "";
    const aggregateData = useMemo(() => {
        if (!allFilteredIds) return svarData;
        const idSet = new Set(allFilteredIds);
        return svarData.filter(r => idSet.has(r.id as string));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [svarData, allFilteredIdsKey]);

    const footerValues = useMemo(
        () => computeFooterValues(columnsRef.current, aggregateData),
        [aggregateData] // eslint-disable-line react-hooks/exhaustive-deps
    );

    // ── Pagination ────────────────────────────────────────────────────────────
    const pageSizeStateRef    = useRef(pageSizeState);
    pageSizeStateRef.current  = pageSizeState;
    const enablePaginationRef = useRef(enablePagination);
    enablePaginationRef.current = enablePagination;

    const applyPageRef = useRef<(page: number, filteredIds: string[] | null) => void>(() => {});
    applyPageRef.current = (page: number, filteredIds: string[] | null) => {
        if (!enablePaginationRef.current || !apiRef.current) return;
        const store = (apiRef.current as any).getStores?.()?.data;
        if (!store?.setState) return;
        const allIds = filteredIds ?? svarDataRef.current.map(r => String(r.id));
        const ps = pageSizeStateRef.current;
        const start = (page - 1) * ps;
        ownStoreUpdateRef.current = true;
        store.setState({ _filterIds: allIds.slice(start, start + ps) });
        ownStoreUpdateRef.current = false;
    };

    const totalFilteredRows = allFilteredIds != null ? allFilteredIds.length : svarData.length;
    const totalPages  = Math.max(1, Math.ceil(totalFilteredRows / pageSizeState));
    const pageStart   = totalFilteredRows === 0 ? 0 : (currentPage - 1) * pageSizeState + 1;
    const pageEnd     = Math.min(currentPage * pageSizeState, totalFilteredRows);

    useEffect(() => {
        applyPageRef.current(currentPage, allFilteredIdsRef.current);
    }, [currentPage]);

    useEffect(() => {
        setCurrentPage(1);
        applyPageRef.current(1, allFilteredIdsRef.current);
    }, [pageSizeState]);

    // footerValues is accessed via ref so it doesn't trigger svarColumns to rebuild on every
    // filter change — that rebuild would cause SVAR to re-emit filter-rows, creating an
    // infinite loop. Footers are instead updated directly in the SVAR store via the effect below.
    const footerValuesRef = useRef(footerValues);
    footerValuesRef.current = footerValues;

    const { cols: svarColumns, splitLeft } = useMemo(
        () => buildSvarColumns(columns, selectionMode, selectionStyle, filtersVisible, hiddenCols, footerValuesRef.current, restoredWidths, customCellMap, enableRowReorder, enumDisplayMaps),
        [columns, selectionMode, selectionStyle, filtersVisible, hiddenCols, restoredWidths, customCellMap, enableRowReorder, enumDisplayMaps] // eslint-disable-line react-hooks/exhaustive-deps
    );

    useEffect(() => {
        const store = (apiRef.current as any)?.getStores?.()?.data;
        if (!store) return;
        const cols: any[] | undefined = store.getState()?.columns;
        if (!Array.isArray(cols)) return;
        const fv = footerValuesRef.current;
        // Skip if the filter-rows handler already wrote the correct footer values in this cycle.
        let changed = false;
        const updatedCols = cols.map((col: any) => {
            const text = fv[col.id];
            if (text !== undefined) {
                if (col.footer?.text !== text || col.footer?.css !== "svar-footer-aggregate") {
                    changed = true;
                    return { ...col, footer: { text, css: "svar-footer-aggregate" } };
                }
                return col;
            }
            if (col.footer?.css === "svar-footer-aggregate") {
                changed = true;
                return { ...col, footer: undefined };
            }
            return col;
        });
        if (changed) {
            ownStoreUpdateRef.current = true;
            store.setState({ columns: updatedCols });
            ownStoreUpdateRef.current = false;
        }
    }, [footerValues]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Mendix selection exposure ─────────────────────────────────────────────
    // Driven by selectionMode so the developer doesn't need to match itemSelection.type manually.
    const applyMendixSelection = useCallback((items: ObjectItem[]) => {
        const sel = itemSelectionRef.current;
        if (!sel) return;
        if (sel.type === "Single") {
            (sel as SelectionSingleValue).setSelection(items[0] ?? undefined);
        } else if (sel.type === "Multi") {
            (sel as SelectionMultiValue).setSelection(items);
        }
    }, []);

    // ── Grid event handlers ───────────────────────────────────────────────────
    const onSelectRow = useCallback(() => {
        if (!apiRef.current || selectionMode === "none") return;
        if (enforcingSingleSelectionRef.current) return;

        const selectedIds: string[] = apiRef.current.getState().selectedRows ?? [];

        // Enforce single selection for "single" mode — SVAR's multiselect prop does not apply
        // to custom checkbox cells, so we programmatically deselect extra rows here.
        if (selectionMode === "single" && selectedIds.length > 1) {
            const toKeep = selectedIds[selectedIds.length - 1];
            enforcingSingleSelectionRef.current = true;
            selectedIds.forEach(id => {
                if (id !== toKeep) apiRef.current.exec("select-row", { id, mode: false, toggle: true });
            });
            enforcingSingleSelectionRef.current = false;
            const row = rowsRef.current.find(r => r.id === toKeep);
            if (row) applyMendixSelection([row]);
            if (onRowSelectAction && row) onRowSelectAction.get(row).execute?.();
            if (onRowClickAction && row) {
                if (editingCellRef.current) {
                    pendingRowClickRef.current = { item: row };
                } else {
                    onRowClickAction.get(row).execute?.();
                }
            }
            return;
        }

        const selected = rowsRef.current.filter(r => selectedIds.includes(r.id));
        const last = selected[selected.length - 1] ?? null;
        applyMendixSelection(selected);
        if (onRowSelectAction && last) onRowSelectAction.get(last).execute?.();
        if (onRowClickAction && last) {
            if (editingCellRef.current) {
                // A cell editor is currently open. Deferring the row-click action prevents
                // its nanoflow from marking EditableValue as readOnly before update-cell fires
                // and we call setValue. onUpdateCell will drain this ref after setValue.
                pendingRowClickRef.current = { item: last };
            } else {
                onRowClickAction.get(last).execute?.();
            }
        }
    }, [selectionMode, applyMendixSelection, onRowSelectAction, onRowClickAction]);

    const onUpdateCell = useCallback(
        ({ id, column, value }: { id: string; column: string; value: unknown }) => {
            if (reInitInProgressRef.current) return;

            // Fire any row-click action that was deferred while the cell editor was open.
            // Called at every exit so the deferred click always reaches Mendix, even when
            // the cell value is unchanged or the value conversion fails.
            const drainPendingRowClick = () => {
                const pending = pendingRowClickRef.current;
                if (pending) {
                    pendingRowClickRef.current = null;
                    setTimeout(() => onRowClickActionRef.current?.get(pending.item).execute?.(), 0);
                }
            };

            const item = rowsRef.current.find(r => r.id === id);
            if (!item) { drainPendingRowClick(); return; }
            const colConfig = columns.find(c => c.columnKey === column);
            if (!colConfig?.attribute) { drainPendingRowClick(); return; }
            const editable = colConfig.attribute.get(item);

            try {
                const attrType = colConfig.attribute.type as string;
                // null/undefined/"" for Boolean means SVAR fired without a valid selection — no-op.
                if (attrType === "Boolean" && value !== "true" && value !== "false" && value !== true && value !== false) {
                    drainPendingRowClick(); return;
                }
                let newValue: any;
                if (value == null || value === "") {
                    newValue = undefined;
                } else if (colConfig.editorType === "datepicker") {
                    newValue = value instanceof Date ? value : new Date(String(value));
                } else {
                    // SVAR converts falsy option id `false` to "" when firing update-cell,
                    // so treat "" as false for Boolean attributes.
                    if (attrType === "Boolean") newValue = value === true || value === "true";
                    else if (attrType === "Integer" || attrType === "Long" || attrType === "Decimal") newValue = new Big(String(value));
                    else newValue = String(value);
                }

                // Use initialValue from open-editor (if that ref still points to this cell)
                // as the reference for change detection; fall back to editable.value otherwise.
                const editing = editingCellRef.current;
                const refMatches = editing != null && editing.id === String(id) && editing.column === column;
                const prevRaw   = refMatches ? editing!.initialValue : editable.value;
                if (refMatches) editingCellRef.current = null;

                let sameValue: boolean;
                if (newValue === undefined) {
                    sameValue = prevRaw == null || prevRaw === "";
                } else if (newValue instanceof Big && prevRaw instanceof Big) {
                    sameValue = newValue.eq(prevRaw);
                } else if (newValue instanceof Date && prevRaw instanceof Date) {
                    sameValue = newValue.getTime() === prevRaw.getTime();
                } else {
                    sameValue = prevRaw != null && prevRaw !== "" && String(newValue) === String(prevRaw);
                }
                if (sameValue) { drainPendingRowClick(); return; }

                const capturedColKey = colConfig.columnKey;
                const capturedRowId  = String(id);

                const fireAction = () => {
                    setTimeout(() => {
                        const freshCol  = columnsRef.current.find(c => c.columnKey === capturedColKey);
                        const freshItem = rowsRef.current.find(r => String(r.id) === capturedRowId);
                        if (freshCol && freshItem) freshCol.onCellEditAction?.get(freshItem).execute?.();
                        drainPendingRowClick();
                    }, 0);
                };

                if (editable.readOnly) {
                    // EditableValue is permanently readOnly (page-context nanoflow changed state).
                    // Bypass it by writing directly to the underlying MxObject via mx.data.
                    const mxClient = (window as any).mx;
                    if (mxClient?.data?.get) {
                        const attrName = colConfig.xpathName?.split("/").pop() ?? "";
                        if (!attrName) {
                            console.warn("[SVARGrid] Column", colConfig.columnKey,
                                "– xpathName is not configured. The new value cannot be written " +
                                "when EditableValue is read-only. Set the XPath Name in Studio Pro " +
                                "for this column to enable inline editing.");
                        }

                        let mxVal: any;
                        if (newValue === undefined)          mxVal = "";
                        else if (newValue instanceof Big)    mxVal = newValue.toNumber();
                        else if (newValue instanceof Date)   mxVal = newValue;
                        else if (typeof newValue === "boolean") mxVal = newValue;
                        else                                 mxVal = String(newValue);

                        mxClient.data.get({
                            guid: capturedRowId,
                            callback: (mxObj: any) => {
                                if (mxObj && attrName) mxObj.set(attrName, mxVal);
                                fireAction();
                            },
                            error: () => drainPendingRowClick()
                        });
                        return;
                    }
                }

                try { editable.setValue(newValue as any); } catch { /* readOnly */ }
                fireAction();
            } catch { drainPendingRowClick(); }
        },
        [columns]
    );

    const initGrid = useCallback((api: any) => {
        apiRef.current = api;

        const store = (api as any).getStores?.()?.data;

        if (store) {
            const originalInit = store.init.bind(store);
            store.init = function(e: any) {
                reInitInProgressRef.current = true;
                originalInit(e);
                reInitInProgressRef.current = false;
                // Snapshot before the async gap — filterValuesRef could be updated by a
                // concurrent filter-rows event between now and when the timeout fires.
                const savedFilters = { ...filterValuesRef.current };
                const savedSort    = { ...sortRef.current };
                // SVAR erases filter and sort state on re-init (e.g. when columns change); restore both.
                setTimeout(() => {
                    applyingConfigRef.current = true;
                    for (const [key, value] of Object.entries(savedFilters)) {
                        if (value !== "" && value !== null && value !== undefined) {
                            if (!svarColHasFilter(store, key)) continue;
                            api.exec("filter-rows", { key, value }).catch(() => {});
                        }
                    }
                    applyingConfigRef.current = false;
                    if (Object.keys(savedSort).length > 0) {
                        const sid = new Map<string, string>();
                        for (const col of columnsRef.current) sid.set(getStableKey(col.columnKey), col.columnKey);
                        const entries = Object.entries(savedSort)
                            .sort(([, a], [, b]) => (a.index ?? 999) - (b.index ?? 999));
                        for (let i = 0; i < entries.length; i++) {
                            const [sk, { order }] = entries[i];
                            const colId = sid.get(sk);
                            if (colId) {
                                api.exec("sort-rows", { key: colId, order, add: i > 0 }).catch(() => {});
                            }
                        }
                    }
                }, 0);
            };
        }

        if (store) {
            api.on("filter-rows", () => {
                // Ignore events fired during store.init — filterValues is empty at that point
                // and overwriting filterValuesRef would erase config-restored values.
                if (reInitInProgressRef.current) return;
                // ownStoreUpdateRef guards synchronous store.setState callers (pagination,
                // footer updates). However Je.exec is async — the filter-rows event can fire
                // AFTER ownStoreUpdateRef is already cleared (when store.setState({columns})
                // in the footerValues useEffect triggers SVAR's filter route asynchronously).
                // Content-compare the IDs to catch these echo events and avoid an infinite loop:
                //   footerValues effect → store.setState → async filter-rows → setAllFilteredIds
                //   → re-render → aggregateData/footerValues change → footerValues effect → ...
                if (ownStoreUpdateRef.current) return;

                const state = store.getState();
                const ids: string[] | null = Array.isArray(state?._filterIds)
                    ? (state._filterIds as string[])
                    : null;

                // Skip if IDs haven't changed by content (SVAR always creates a new array).
                const prevIds = allFilteredIdsRef.current;
                const sameIds = ids === null
                    ? prevIds === null
                    : prevIds !== null && ids.length === prevIds.length && ids.every((v, i) => v === prevIds[i]);

                filterValuesRef.current = (state?.filterValues as Record<string, unknown>) ?? {};

                if (sameIds) return; // nothing changed — don't re-render or re-save

                allFilteredIdsRef.current = ids;
                setAllFilteredIds(ids);
                setCurrentPage(1);

                // Skip saving config while restoring it (startup) to avoid corrupting saved state.
                if (!applyingConfigRef.current) {
                    saveConfig();
                }

                // Only update pagination here; footer column values are updated
                // reactively by the footerValues useEffect after the render cycle.
                // Calling store.setState({ columns }) here while SVAR is still
                // processing the filter-rows event causes reentrant K.exec calls
                // that crash on transitional undefined column entries.
                if (enablePaginationRef.current) {
                    const allIds = ids ?? svarDataRef.current.map(r => String(r.id));
                    ownStoreUpdateRef.current = true;
                    store.setState({ _filterIds: allIds.slice(0, pageSizeStateRef.current) });
                    ownStoreUpdateRef.current = false;
                }
            });
        }

        api.on("open-editor", (ev: any) => {
            // Capture the cell being edited and its value at open-time.
            // Only open-editor (not focus-cell) is used here: focus-cell for the *next*
            // cell fires BEFORE update-cell for the *current* cell when the user clicks
            // a different row to leave, so using focus-cell would overwrite this ref and
            // break the id match in onUpdateCell.
            // open-editor fires reliably for every SVAR editor (single-click inline,
            // double-click popup, Tab auto-advance) and always precedes update-cell.
            const rowId  = ev?.id     != null ? String(ev.id)     : null;
            const colKey = ev?.column != null ? String(ev.column) : null;
            if (!rowId || !colKey) return;
            const item      = rowsRef.current.find(r => String(r.id) === rowId);
            const colConfig = columnsRef.current.find(c => c.columnKey === colKey);
            if (item && colConfig?.attribute) {
                editingCellRef.current = {
                    id:           rowId,
                    column:       colKey,
                    initialValue: colConfig.attribute.get(item).value
                };
            }
        });

        // Escape cancels the edit — clear so onUpdateCell won't fire.
        api.on("close-editor", (ev: any) => {
            if (ev?.ignore) editingCellRef.current = null;
        });
        api.on("resize-column", ({ id, width, inProgress }: any) => {
            if (inProgress || !id || !width) return;
            const stableKey = getStableKey(id as string);
            widthsRef.current = { ...widthsRef.current, [stableKey]: width as number };
            setRestoredWidths(prev => ({ ...prev, [stableKey]: width as number }));
            saveConfig();
        });
        api.on("sort-rows", () => {
            reorderedIdsRef.current = null; // explicit sort clears custom drag order
            sortRef.current = { ...(api.getState().sortMarks ?? {}) };
            saveConfig();
        });
        api.on("move-item", ({ id, inProgress }: { id: string; inProgress: boolean }) => {
            if (inProgress) return;
            // Capture SVAR's current data order so that when Mendix refreshes rows
            // (possibly in original sort order), we re-apply the drag result.
            const storeData = (api as any).getStores?.()?.data?.getState()?.data;
            if (Array.isArray(storeData)) {
                const newOrder = storeData.map((r: any) => String(r.id));
                reorderedIdsRef.current = newOrder;
                // Write the ID of the row that now follows the moved row (empty = moved to last position).
                const targetAttr = reorderTargetIdAttributeRef.current;
                if (targetAttr && targetAttr.status === "available") {
                    const movedIdx = newOrder.indexOf(String(id));
                    const successorId = movedIdx >= 0 && movedIdx < newOrder.length - 1
                        ? newOrder[movedIdx + 1]
                        : "";
                    try { targetAttr.setValue(successorId); } catch { /* read-only */ }
                }
            }
            const item = rowsRef.current.find(r => r.id === id);
            if (item) onRowReorderActionRef.current?.get(item).execute?.();
        });

        const saved = sortRef.current;
        if (Object.keys(saved).length > 0) {
            const stableToId = new Map<string, string>();
            for (const col of columnsRef.current) stableToId.set(getStableKey(col.columnKey), col.columnKey);
            const entries = Object.entries(saved).sort(([, a], [, b]) => (a.index ?? 999) - (b.index ?? 999));
            for (let i = 0; i < entries.length; i++) {
                const [sk, { order }] = entries[i];
                const colId = stableToId.get(sk);
                if (colId) {
                    api.exec("sort-rows", { key: colId, order, add: i > 0 }).catch(() => {});
                }
            }
        }

        const savedFilters = filterValuesRef.current;
        if (Object.keys(savedFilters).length > 0) {
            const initStore = (api as any).getStores?.()?.data;
            setTimeout(() => {
                for (const [key, value] of Object.entries(savedFilters)) {
                    if (value !== "" && value !== null && value !== undefined) {
                        if (!svarColHasFilter(initStore, key)) continue;
                        api.exec("filter-rows", { key, value }).catch(() => {});
                    }
                }
            }, 0);
        }

        if (enablePaginationRef.current) {
            setTimeout(() => applyPageRef.current(1, null), 0);
        }
    }, [saveConfig]);

    const clearAllFilters = useCallback(() => {
        if (!apiRef.current) return;
        columns.forEach(col => {
            if (col.filterType !== "none") apiRef.current.exec("filter-rows", { key: col.columnKey, value: "" });
        });
    }, [columns]);

    const handleToggleFilters = useCallback(() => {
        setFiltersVisible(prev => !prev);
    }, []);

    const toggleColumn = useCallback((colKey: string) => {
        setHiddenCols(prev => {
            const next = new Set(prev);
            if (next.has(colKey)) next.delete(colKey); else next.add(colKey);
            return next;
        });
    }, []);

    // ── Export handlers ───────────────────────────────────────────────────────
    const handleExportCSV = useCallback(() => {
        exportCSV(columns, hiddenCols, aggregateData);
    }, [columns, hiddenCols, aggregateData]);

    const handleExportExcel = useCallback(() => {
        exportExcel(columns, hiddenCols, aggregateData);
    }, [columns, hiddenCols, aggregateData]);

    const handleExportPdf = useCallback(() => {
        exportPdf(columns, hiddenCols, aggregateData);
    }, [columns, hiddenCols, aggregateData]);

    const hasAnyFilterable = columns.some(c => c.filterType !== "none");
    const showToolbar = !!toolbarWidgets || (showFilterControls && hasAnyFilterable) || showColumnPicker || showExportControls;

    const splitProp = splitLeft > 0 ? { left: splitLeft } : undefined;

    const containerStyle: CSSProperties = {
        height: gridHeight,
        width: gridWidth ?? "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
        ...style
    };

    // ── Pagination alignment ──────────────────────────────────────────────────
    const pagerJustify = paginationAlignment === "center" ? "center"
        : paginationAlignment === "right" ? "flex-end" : "flex-start";

    const pagerBar = enablePagination ? (
        <div className="svar-pager" style={{ justifyContent: pagerJustify }}>
            <button className="svar-pager-btn" disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)} title="First page">&#171;</button>
            <button className="svar-pager-btn" disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)} title="Previous page">&#8249;</button>
            <span className="svar-pager-info">{pageStart}–{pageEnd} of {totalFilteredRows}</span>
            <button className="svar-pager-btn" disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => p + 1)} title="Next page">&#8250;</button>
            <button className="svar-pager-btn" disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(totalPages)} title="Last page">&#187;</button>
            <select className="svar-pager-select" value={pageSizeState}
                onChange={e => { setPageSizeState(Number(e.target.value)); setCurrentPage(1); }}>
                {PAGE_SIZE_OPTIONS.map(n => (
                    <option key={n} value={n}>{n} per page</option>
                ))}
            </select>
        </div>
    ) : null;

    return (
        <div className={`svar-datagrid-wrapper${rowStriping ? " svar-striped" : ""}${className ? ` ${className}` : ""}`} style={containerStyle}>
            {paginationPosition === "above" && pagerBar}
            {showToolbar && (
                <div className="svar-toolbar">
                    {toolbarWidgets && <div className="svar-toolbar-widgets">{toolbarWidgets}</div>}
                    <div className="svar-filter-bar">
                        {showFilterControls && hasAnyFilterable && (
                            <>
                                <button className="svar-filter-btn" onClick={handleToggleFilters}>
                                    <Ico d={filtersVisible ? BI_FUNNEL_X : BI_FUNNEL} />
                                    {filtersVisible ? "Hide filters" : "Show filters"}
                                </button>
                                {filtersVisible && (
                                    <button className="svar-filter-btn" onClick={clearAllFilters}>
                                        <Ico d={BI_X_LG} />
                                        Clear filters
                                    </button>
                                )}
                            </>
                        )}
                        {showColumnPicker && (
                            <div className="svar-col-picker-anchor" ref={colPickerRef}>
                                <button className={`svar-filter-btn${colPickerOpen ? " active" : ""}`}
                                    onClick={() => setColPickerOpen(o => !o)}>
                                    <Ico d={BI_COLUMNS} />
                                    Columns &#9662;
                                </button>
                                {colPickerOpen && (
                                    <div className="svar-col-picker">
                                        {columns.map(col => (
                                            <label key={col.columnKey} className="svar-col-picker-item">
                                                <input type="checkbox" checked={!hiddenCols.has(col.columnKey)}
                                                    onChange={() => toggleColumn(col.columnKey)} />
                                                <span>{col.header}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        {showExportControls && (
                            <>
                                <button className="svar-filter-btn" onClick={handleExportCSV}
                                    title="Export visible columns to CSV">
                                    <Ico d={BI_DOWNLOAD} />
                                    Export CSV
                                </button>
                                <button className="svar-filter-btn" onClick={handleExportExcel}
                                    title="Export visible columns to Excel">
                                    <Ico d={BI_DOWNLOAD} />
                                    Export Excel
                                </button>
                                <button className="svar-filter-btn" onClick={handleExportPdf}
                                    title="Afdrukken (opent het printvenster)">
                                    <Ico d={BI_PRINTER} />
                                    Afdrukken
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
            <div className="svar-grid-area" style={{ flex: "1 1 auto", minHeight: 0, position: "relative" }}>
                <ThemeWrapper theme={theme}>
                    <Grid
                        init={initGrid}
                        data={gridData as any}
                        columns={svarColumns as any}
                        header={enableHeader}
                        footer={enableFooter}
                        sortMarks={sortMarks as any}
                        select={selectionMode !== "none"}
                        multiselect={selectionMode === "multi"}
                        reorder={enableRowReorder}
                        autoRowHeight={autoRowHeight}
                        undo={enableUndo}
                        columnStyle={columnStyleFn as any}
                        onSelectRow={onSelectRow}
                        onUpdateCell={onUpdateCell as any}
                        filterValues={EMPTY_FILTER_VALUES as any}
                        split={splitProp as any}
                    />
                </ThemeWrapper>
                {(isLoading || rows.length === 0) && (
                    <div className="svar-datagrid-overlay">
                        <span>{isLoading ? "Loading..." : emptyPlaceholder}</span>
                    </div>
                )}
            </div>
            {paginationPosition === "below" && pagerBar}
        </div>
    );
}
