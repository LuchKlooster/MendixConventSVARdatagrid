import { SVARdatagridPreviewProps } from "../typings/SVARdatagridProps";

export type Platform = "web" | "desktop";
export type Properties = PropertyGroup[];

type PropertyGroup = {
    caption: string;
    propertyGroups?: PropertyGroup[];
    properties?: Property[];
};

type Property = {
    key: string;
    caption: string;
    description?: string;
    objectHeaders?: string[];
    objects?: ObjectProperties[];
    properties?: Properties[];
};

type ObjectProperties = {
    properties: PropertyGroup[];
    captions?: string[];
};

export type Problem = {
    property?: string;
    severity?: "error" | "warning" | "deprecation";
    message: string;
    studioMessage?: string;
    url?: string;
    studioUrl?: string;
};

type BaseProps = {
    type: "Image" | "Container" | "RowLayout" | "Text" | "DropZone" | "Selectable" | "Datasource";
    grow?: number;
};

type TextProps = BaseProps & {
    type: "Text";
    content: string;
    fontSize?: number;
    fontColor?: string;
    bold?: boolean;
    italic?: boolean;
};

type ContainerProps = BaseProps & {
    type: "Container" | "RowLayout";
    children: PreviewProps[];
    borders?: boolean;
    borderRadius?: number;
    backgroundColor?: string;
    borderWidth?: number;
    padding?: number;
};

type DropZoneProps = BaseProps & {
    type: "DropZone";
    property: object;
    placeholder?: string;
};

type DatasourceProps = BaseProps & {
    type: "Datasource";
    property: object | null;
    child?: PreviewProps;
};

export type PreviewProps = TextProps | ContainerProps | DropZoneProps | DatasourceProps;

export function getProperties(
    values: SVARdatagridPreviewProps,
    defaultProperties: Properties
): Properties {
    updateColumnsProperties(defaultProperties, values);

    if (!values.itemSelection) {
        hidePropertiesIn(defaultProperties, ["selectionStyle", "onRowSelectAction", "autoSelectRow"]);
    }

    return defaultProperties;
}

function updateColumnsProperties(groups: Properties, values: SVARdatagridPreviewProps): void {
    for (const group of groups) {
        if (group.propertyGroups) {
            updateColumnsProperties(group.propertyGroups, values);
        }
        if (!group.properties) continue;
        for (const prop of group.properties) {
            if (prop.key !== "columns") continue;

            prop.objectHeaders = ["Header", "Content", "Width (px)"];

            if (!prop.objects) continue;
            prop.objects.forEach((obj, idx) => {
                const col = values.columns[idx];
                if (!col) return;

                const isAttr    = col.showContentAs === "attribute" || !col.showContentAs;
                const isDynamic = col.showContentAs === "dynamicText";
                const isCustom  = col.showContentAs === "customContent";

                hidePropertiesIn(obj.properties, isAttr    ? [] : ["attribute"]);
                hidePropertiesIn(obj.properties, isDynamic ? [] : ["dynamicText"]);
                hidePropertiesIn(obj.properties, isCustom  ? [] : ["content"]);

                if (!isAttr) {
                    hidePropertiesIn(obj.properties, ["sortable"]);
                }

                const contentLabel = isAttr
                    ? (col.attribute || "[No attribute]")
                    : isDynamic
                        ? (col.dynamicText || "Dynamic text")
                        : "Custom content";
                const widthLabel = col.width != null ? String(col.width) : "150";

                obj.captions = [col.header || "[No header]", contentLabel, widthLabel];
            });
        }
    }
}

function hidePropertiesIn(groups: Properties | undefined, keys: string[]): void {
    if (!groups || keys.length === 0) return;
    for (const group of groups) {
        if (group.properties) {
            group.properties = group.properties.filter(p => !keys.includes(p.key));
        }
        if (group.propertyGroups) {
            hidePropertiesIn(group.propertyGroups, keys);
        }
    }
}

export function check(values: SVARdatagridPreviewProps): Problem[] {
    const errors: Problem[] = [];

    if (values.columns.length === 0) {
        errors.push({
            property: "columns",
            severity: "error",
            message: "At least one column must be configured."
        });
    }

    values.columns.forEach((col, idx) => {
        if (!col.header || col.header.trim() === "") {
            errors.push({
                property: `columns/${idx}/header`,
                severity: "warning",
                message: `Column ${idx + 1} has no header text.`
            });
        }
    });

    return errors;
}

export function getPreview(values: SVARdatagridPreviewProps): PreviewProps {
    const headers: PreviewProps[] = values.columns.map(col => ({
        type: "Container" as const,
        children: [
            {
                type: "Text" as const,
                content: col.header || "(no header)",
                bold: true,
                fontColor: "#ffffff"
            }
        ],
        backgroundColor: "#1a73e8",
        padding: 6,
        grow: 1,
        borders: false
    }));

    const customContentDropZones: PreviewProps[] = values.columns
        .filter(col => col.showContentAs === "customContent" && col.content)
        .map(col => ({
            type: "DropZone" as const,
            property: col.content,
            placeholder: `Custom content: ${col.header || "(no header)"}`
        } as PreviewProps));

    const headerRow: PreviewProps = {
        type: "RowLayout",
        children: headers.length > 0 ? headers : [{ type: "Text", content: "No columns configured" }],
        borders: true,
        borderWidth: 1,
        backgroundColor: "#1a73e8"
    };

    const toolbarDropZone: PreviewProps = {
        type: "DropZone",
        property: (values as any).toolbarWidgets,
        placeholder: "Toolbar widgets (buttons, etc.)"
    };

    return {
        type: "Container",
        children: [
            toolbarDropZone,
            {
                type: "Datasource",
                property: values.datasource ?? null,
                child: {
                    type: "Container",
                    borders: true,
                    borderWidth: 1,
                    children: [headerRow, ...customContentDropZones]
                }
            }
        ],
        borders: false
    };
}

export function getCustomCaption(values: SVARdatagridPreviewProps): string {
    const count = values.columns.length;
    return `SVAR Data Grid (${count} column${count !== 1 ? "s" : ""})`;
}
