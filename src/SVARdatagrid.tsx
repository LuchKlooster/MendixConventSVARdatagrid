import { ReactElement, useMemo } from "react";
import { SVARdatagridContainerProps } from "../typings/SVARdatagridProps";
import { SVARDataGridComponent } from "./components/SVARDataGridComponent";
import "./ui/SVARdatagrid.css";

export function SVARdatagrid(props: SVARdatagridContainerProps): ReactElement {
    const {
        datasource: ds,
        columns,
        gridHeight,
        gridWidth,
        theme,
        enableHeader,
        enableFooter,
        sortMarks,
        rowStriping,
        autoRowHeight,
        enableUndo,
        selectionStyle,
        itemSelection,
        onRowSelectAction,
        autoSelectRow,
        onRowClickAction,
        emptyPlaceholder,
        showFilterControls,
        showColumnPicker,
        showExportControls,
        enableRowReorder,
        onRowReorderAction,
        reorderTargetIdAttribute,
        toolbarWidgets,
        configAttribute,
        onConfigChangeAction,
        enablePagination,
        pageSize,
        paginationPosition,
        paginationAlignment,
        class: className,
        style
    } = props;

    const rows = ds.items ?? [];

    // Build a stable string key so columnConfigs is only recreated when columns
    // actually change in Studio Pro (not on every Mendix reactive re-render).
    // Mendix ListAttributeValue / ListWidgetValue references are stable across renders.
    const columnKey = columns.map((col, idx) =>
        (col.attribute?.id ?? `__${col.showContentAs}_${idx}`) + ":" + (col.showContentAs ?? "")
    ).join("|");

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const columnConfigs = useMemo(() => columns.map((col, idx) => ({
        columnKey: col.attribute?.id ?? `__${col.showContentAs}_${idx}`,
        showContentAs: (col.showContentAs ?? "attribute") as "attribute" | "dynamicText" | "customContent",
        xpathName: col.xpathName ?? "",
        attribute: col.attribute ?? undefined,
        dynamicText: col.dynamicText ?? undefined,
        content: col.content ?? undefined,
        header: col.header,
        width: col.width,
        sortable: col.sortable,
        resizable: col.resizable,
        freeze: col.freeze,
        flexgrow: col.flexgrow ?? false,
        filterType: (col.filterType ?? "none") as "none" | "text" | "datepicker" | "daterange",
        editorType: (col.editorType ?? "none") as "none" | "text" | "datepicker",
        onCellEditAction: col.onCellEditAction ?? undefined,
        alignment: (col.alignment ?? "auto") as "auto" | "left" | "center" | "right",
        decimalPlaces: col.decimalPlaces ?? -1,
        currencySymbol: col.currencySymbol ?? "",
        dateFormat: col.dateFormat ?? "",
        verticalHeader: col.verticalHeader ?? false,
        aggregateFunction: (col.aggregateFunction ?? "none") as "none" | "sum" | "count" | "average",
        displayStyle: (col.displayStyle ?? "default") as "default" | "progressBar"
    // eslint-disable-next-line react-hooks/exhaustive-deps
    })), [columnKey]);

    return (
        <SVARDataGridComponent
            rows={rows}
            columns={columnConfigs}
            gridHeight={gridHeight}
            gridWidth={gridWidth > 0 ? gridWidth : undefined}
            theme={theme}
            enableHeader={enableHeader}
            enableFooter={enableFooter}
            sortMarks={sortMarks}
            rowStriping={rowStriping}
            autoRowHeight={autoRowHeight}
            enableUndo={enableUndo}
            selectionStyle={selectionStyle ?? "row"}
            itemSelection={itemSelection}
            onRowSelectAction={onRowSelectAction}
            autoSelectRow={autoSelectRow ?? 0}
            onRowClickAction={onRowClickAction}
            emptyPlaceholder={emptyPlaceholder ?? "No data"}
            showFilterControls={showFilterControls}
            showColumnPicker={showColumnPicker}
            showExportControls={showExportControls}
            enableRowReorder={enableRowReorder}
            onRowReorderAction={onRowReorderAction}
            reorderTargetIdAttribute={reorderTargetIdAttribute}
            toolbarWidgets={toolbarWidgets}
            configAttribute={configAttribute}
            onConfigChangeAction={onConfigChangeAction}
            enablePagination={enablePagination}
            pageSize={pageSize}
            paginationPosition={paginationPosition ?? "below"}
            paginationAlignment={paginationAlignment ?? "left"}
            className={className}
            style={style}
            isLoading={ds.status === "loading"}
        />
    );
}
