import { useStore } from "@svar-ui/lib-react";

interface CheckboxCellProps {
    row: { id: string };
    api: any;
}

export function SelectionCheckboxCell({ row, api }: CheckboxCellProps) {
    const selectedRows: string[] = useStore(api, "selectedRows") ?? [];
    const checked = selectedRows.indexOf(row.id) !== -1;

    function onChange(e: React.ChangeEvent<HTMLInputElement>) {
        api.exec("select-row", { id: row.id, mode: e.target.checked, toggle: true });
    }

    return (
        <div data-action="ignore-click">
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                style={{ cursor: "pointer", margin: 0, display: "block" }}
            />
        </div>
    );
}
