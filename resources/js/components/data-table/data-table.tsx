import { type ReactNode } from 'react';
import {
    type ColumnDef,
    type SortingState,
    type Table as TanstackTable,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type Props<TData, TValue> = {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    isLoading?: boolean;
    skeletonRows?: number;
    emptyState?: ReactNode;
    className?: string;
    sorting?: SortingState;
    onSortingChange?: (s: SortingState) => void;
    onRowClick?: (row: TData) => void;
};

export function DataTable<TData, TValue>({
    columns,
    data,
    isLoading = false,
    skeletonRows = 5,
    emptyState,
    className,
    sorting,
    onSortingChange,
    onRowClick,
}: Props<TData, TValue>) {
    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: onSortingChange
            ? (updater) => {
                  const next =
                      typeof updater === 'function'
                          ? updater(sorting ?? [])
                          : updater;
                  onSortingChange(next);
              }
            : undefined,
        state: {
            sorting,
        },
    });

    return (
        <div className={cn('overflow-hidden rounded-xl border border-slate-200 bg-white', className)}>
            <Table>
                <TableHeader className="bg-slate-50">
                    {table.getHeaderGroups().map((group) => (
                        <TableRow key={group.id} className="border-slate-100">
                            {group.headers.map((header) => {
                                const sortDir = header.column.getIsSorted();
                                const canSort = header.column.getCanSort();
                                return (
                                    <TableHead
                                        key={header.id}
                                        className={cn(
                                            'px-4 text-[11px] font-semibold tracking-wider text-slate-500 uppercase',
                                            canSort && 'cursor-pointer select-none',
                                        )}
                                        onClick={
                                            canSort
                                                ? header.column.getToggleSortingHandler()
                                                : undefined
                                        }
                                    >
                                        <span className="inline-flex items-center gap-1">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef.header,
                                                      header.getContext(),
                                                  )}
                                            {canSort &&
                                                (sortDir === 'asc' ? (
                                                    <ChevronUp className="h-3 w-3 text-[#3B82F6]" />
                                                ) : sortDir === 'desc' ? (
                                                    <ChevronDown className="h-3 w-3 text-[#3B82F6]" />
                                                ) : (
                                                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                                                ))}
                                        </span>
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <DataTableSkeleton table={table} rows={skeletonRows} />
                    ) : table.getRowModel().rows.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={columns.length}
                                className="h-32 text-center text-sm text-slate-400"
                            >
                                {emptyState ?? 'Belum ada data'}
                            </TableCell>
                        </TableRow>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <TableRow
                                key={row.id}
                                onClick={
                                    onRowClick
                                        ? () => onRowClick(row.original)
                                        : undefined
                                }
                                className={cn(
                                    'border-slate-50 transition hover:bg-slate-50',
                                    onRowClick && 'cursor-pointer',
                                )}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell
                                        key={cell.id}
                                        className="px-4 py-3 align-middle text-sm text-slate-700"
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}

function DataTableSkeleton<TData>({
    table,
    rows,
}: {
    table: TanstackTable<TData>;
    rows: number;
}) {
    const colCount = table.getAllColumns().length;
    return (
        <>
            {Array.from({ length: rows }).map((_, i) => (
                <TableRow key={i} className="border-slate-50">
                    {Array.from({ length: colCount }).map((_, j) => (
                        <TableCell key={j} className="px-4 py-3">
                            <Skeleton className="h-4 w-3/4" />
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </>
    );
}
