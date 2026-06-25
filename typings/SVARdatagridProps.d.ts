/**
 * This file was generated from SVARdatagrid.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ComponentType, CSSProperties, ReactNode } from "react";
import { ActionValue, EditableValue, ListValue, ListActionValue, ListAttributeValue, ListExpressionValue, ListWidgetValue, SelectionSingleValue, SelectionMultiValue } from "mendix";
import { Big } from "big.js";

export type ShowContentAsEnum = "attribute" | "dynamicText" | "customContent";

export type FreezeEnum = "none" | "left" | "right";

export type AlignmentEnum = "auto" | "left" | "center" | "right";

export type AggregateFunctionEnum = "none" | "sum" | "count" | "average";

export type DisplayStyleEnum = "default" | "progressBar";

export type FilterTypeEnum = "none" | "text" | "datepicker" | "daterange";

export type EditorTypeEnum = "none" | "text" | "datepicker";

export interface ColumnsType {
    showContentAs: ShowContentAsEnum;
    xpathName: string;
    attribute?: ListAttributeValue<string | Big | boolean | Date>;
    header: string;
    width: number;
    dynamicText?: ListExpressionValue<string>;
    content?: ListWidgetValue;
    sortable: boolean;
    resizable: boolean;
    freeze: FreezeEnum;
    flexgrow: boolean;
    verticalHeader: boolean;
    alignment: AlignmentEnum;
    decimalPlaces: number;
    currencySymbol: string;
    dateFormat: string;
    aggregateFunction: AggregateFunctionEnum;
    displayStyle: DisplayStyleEnum;
    filterType: FilterTypeEnum;
    editorType: EditorTypeEnum;
    onCellEditAction?: ListActionValue;
}

export type SelectionStyleEnum = "row" | "checkbox";

export type PaginationPositionEnum = "above" | "below";

export type PaginationAlignmentEnum = "left" | "center" | "right";

export type ThemeEnum = "willow" | "willowDark" | "material";

export interface ColumnsPreviewType {
    showContentAs: ShowContentAsEnum;
    xpathName: string;
    attribute: string;
    header: string;
    width: number | null;
    dynamicText: string;
    content: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    sortable: boolean;
    resizable: boolean;
    freeze: FreezeEnum;
    flexgrow: boolean;
    verticalHeader: boolean;
    alignment: AlignmentEnum;
    decimalPlaces: number | null;
    currencySymbol: string;
    dateFormat: string;
    aggregateFunction: AggregateFunctionEnum;
    displayStyle: DisplayStyleEnum;
    filterType: FilterTypeEnum;
    editorType: EditorTypeEnum;
    onCellEditAction: {} | null;
}

export interface SVARdatagridContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    datasource: ListValue;
    columns: ColumnsType[];
    itemSelection?: SelectionSingleValue | SelectionMultiValue;
    selectionStyle: SelectionStyleEnum;
    onRowSelectAction?: ListActionValue;
    autoSelectRow: number;
    toolbarWidgets?: ReactNode;
    onRowClickAction?: ListActionValue;
    emptyPlaceholder: string;
    showFilterControls: boolean;
    showColumnPicker: boolean;
    showExportControls: boolean;
    enableRowReorder: boolean;
    onRowReorderAction?: ListActionValue;
    reorderTargetIdAttribute?: EditableValue<string>;
    configAttribute?: EditableValue<string>;
    onConfigChangeAction?: ActionValue;
    enablePagination: boolean;
    pageSize: number;
    paginationPosition: PaginationPositionEnum;
    paginationAlignment: PaginationAlignmentEnum;
    gridHeight: number;
    gridWidth: number;
    theme: ThemeEnum;
    enableHeader: boolean;
    enableFooter: boolean;
    sortMarks: boolean;
    rowStriping: boolean;
    autoRowHeight: boolean;
    enableUndo: boolean;
}

export interface SVARdatagridPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    datasource: {} | { caption: string } | { type: string } | null;
    columns: ColumnsPreviewType[];
    itemSelection: "None" | "Single" | "Multi";
    selectionStyle: SelectionStyleEnum;
    onRowSelectAction: {} | null;
    autoSelectRow: number | null;
    toolbarWidgets: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    onRowClickAction: {} | null;
    emptyPlaceholder: string;
    showFilterControls: boolean;
    showColumnPicker: boolean;
    showExportControls: boolean;
    enableRowReorder: boolean;
    onRowReorderAction: {} | null;
    reorderTargetIdAttribute: string;
    configAttribute: string;
    onConfigChangeAction: {} | null;
    enablePagination: boolean;
    pageSize: number | null;
    paginationPosition: PaginationPositionEnum;
    paginationAlignment: PaginationAlignmentEnum;
    gridHeight: number | null;
    gridWidth: number | null;
    theme: ThemeEnum;
    enableHeader: boolean;
    enableFooter: boolean;
    sortMarks: boolean;
    rowStriping: boolean;
    autoRowHeight: boolean;
    enableUndo: boolean;
}
