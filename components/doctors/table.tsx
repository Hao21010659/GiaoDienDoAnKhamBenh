import React, { useState, useEffect } from "react";
import type { SVGProps } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  getKeyValue,
  Chip,
  Avatar,
  Button,
  Input,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  useDisclosure,
  Select,
  SelectItem,
  Tooltip,
} from "@heroui/react";
import { Search, Plus } from "lucide-react";
import DoctorForm from "./form";
import EditDoctor from "./edit";
import { buildApiUrl, API_CONFIG } from "@/config/api";

export type IconSvgProps = SVGProps<SVGSVGElement> & { size?: number };

export const DeleteIcon = (props: IconSvgProps) => (
  <svg
    aria-hidden="true"
    fill="none"
    focusable="false"
    height="1em"
    role="presentation"
    viewBox="0 0 20 20"
    width="1em"
    {...props}
  >
    <path
      d="M17.5 4.98332C14.725 4.70832 11.9333 4.56665 9.15 4.56665C7.5 4.56665 5.85 4.64998 4.2 4.81665L2.5 4.98332"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
    />
    <path
      d="M7.08331 4.14169L7.26665 3.05002C7.39998 2.25835 7.49998 1.66669 8.90831 1.66669H11.0916C12.5 1.66669 12.6083 2.29169 12.7333 3.05835L12.9166 4.14169"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
    />
    <path
      d="M15.7084 7.61664L15.1667 16.0083C15.075 17.3166 15 18.3333 12.675 18.3333H7.32502C5.00002 18.3333 4.92502 17.3166 4.83335 16.0083L4.29169 7.61664"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
    />
    <path
      d="M8.60834 13.75H11.3833"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
    />
    <path
      d="M7.91669 10.4167H12.0834"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
    />
  </svg>
);

export const EditIcon = (props: IconSvgProps) => (
  <svg
    aria-hidden="true"
    fill="none"
    focusable="false"
    height="1em"
    role="presentation"
    viewBox="0 0 20 20"
    width="1em"
    {...props}
  >
    <path
      d="M11.05 3.00002L4.20835 10.2417C3.95002 10.5167 3.70002 11.0584 3.65002 11.4334L3.34169 14.1334C3.23335 15.1084 3.93335 15.775 4.90002 15.6084L7.58335 15.15C7.95835 15.0834 8.48335 14.8084 8.74168 14.525L15.5834 7.28335C16.7667 6.03335 17.3 4.60835 15.4583 2.86668C13.625 1.14168 12.2334 1.75002 11.05 3.00002Z"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit={10}
      strokeWidth={1.5}
    />
    <path
      d="M9.90833 4.20831C10.2667 6.50831 12.1333 8.26665 14.45 8.49998"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit={10}
      strokeWidth={1.5}
    />
    <path
      d="M2.5 18.3333H17.5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit={10}
      strokeWidth={1.5}
    />
  </svg>
);

const getStatusInfo = (status: string) => {
  const normalized = (status || "").trim().toLowerCase();
  switch (normalized) {
    case "hoạt động":
      return { label: "Hoạt động", color: "success" as const };
    case "nghỉ phép":
      return { label: "Nghỉ phép", color: "warning" as const };
    case "nghỉ việc":
      return { label: "Nghỉ việc", color: "danger" as const };
    default:
      return { label: status || "", color: "default" as const };
  }
};

// Type definition for doctor data from backend
type DoctorItem = {
  _id: string;
  hoTen: string;
  chuyenKhoa: string;
  trangThai: string;
  createdAt: string;
  updatedAt: string;
};

const columns = [
  {
    key: "stt",
    label: "STT",
  },
  {
    key: "hoTen",
    label: "Tên bác sĩ",
  },
  {
    key: "chuyenKhoa",
    label: "Chuyên khoa",
  },
  {
    key: "createdAt",
    label: "Ngày tạo",
  },
  {
    key: "actions",
    label: "Thao tác",
  },
];

const DoctorsTable = () => {
  const [mounted, setMounted] = useState(false);
  const [page, setPage] = useState(1);
  const [filterValue, setFilterValue] = useState("");
  const [selectedKeys, setSelectedKeys] = useState<any>(new Set([]));
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [data, setData] = useState<DoctorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch doctors data from backend
  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl(API_CONFIG.ENDPOINTS.BACSI.GET_ALL));
      const result = await res.json();
      setData(result.data || []);
    } catch (err) {
      console.error("Lỗi khi tải danh sách bác sĩ:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const hasSearchFilter = Boolean(filterValue);

  const filteredItems = React.useMemo(() => {
    let filteredDoctors = [...data];

    if (hasSearchFilter) {
      filteredDoctors = filteredDoctors.filter(
        (doctor) =>
          doctor.hoTen.toLowerCase().includes(filterValue.toLowerCase()) ||
          doctor.chuyenKhoa.toLowerCase().includes(filterValue.toLowerCase())
      );
    }

    return filteredDoctors;
  }, [data, filterValue, hasSearchFilter]);

  const pages = Math.ceil(filteredItems.length / rowsPerPage);

  const items = React.useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;

    return filteredItems.slice(start, end);
  }, [page, filteredItems, rowsPerPage]);

  const onSearchChange = React.useCallback((value: string) => {
    if (value) {
      setFilterValue(value);
      setPage(1);
    } else {
      setFilterValue("");
    }
  }, []);

  const onClear = React.useCallback(() => {
    setFilterValue("");
    setPage(1);
  }, []);

  const onRowsPerPageChange = React.useCallback((e: any) => {
    setRowsPerPage(Number(e.target.value));
    setPage(1);
  }, []);

  const handleEdit = (doctorId: string) => {
    setEditingDoctorId(doctorId);
    onEditOpen();
  };

  const handleEditClose = () => {
    setEditingDoctorId(null);
    onEditClose();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn chắc chắn muốn xóa bác sĩ này?")) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bacsi/delete-bac-si/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        const error = await res.json();
        console.error("Lỗi xóa:", error);
        alert(`Lỗi: ${error.message}`);
        return;
      }

      alert("Xóa thành công!");
      fetchDoctors();
    } catch (err) {
      console.error("Lỗi khi gọi API xóa:", err);
      alert("Lỗi kết nối đến server.");
    }
  };

  const topContent = React.useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-between gap-3 items-end">
          <Input
            isClearable
            className="w-full sm:max-w-[44%]"
            placeholder="Tìm kiếm theo tên hoặc chuyên khoa..."
            startContent={<Search size={16} />}
            value={filterValue}
            onClear={() => onClear()}
            onValueChange={onSearchChange}
          />
          <Button
            className="bg-foreground text-background"
            endContent={<Plus size={16} />}
            onPress={onOpen}
          >
            Thêm bác sĩ
          </Button>
        </div>
      </div>
    );
  }, [
    filterValue,
    onSearchChange,
    onClear,
    onOpen,
    filteredItems.length,
    onRowsPerPageChange,
  ]);

  const bottomContent = React.useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-center items-center">
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={page}
          total={pages}
          onChange={setPage}
        />
      </div>
    );
  }, [page, pages, filteredItems.length, rowsPerPage]);

  const renderCell = React.useCallback(
    (doctor: DoctorItem, columnKey: any) => {
      const cellValue = doctor[columnKey as keyof DoctorItem];

      switch (columnKey) {
        case "stt":
          const index = items.findIndex((item) => item._id === doctor._id);
          const stt = (page - 1) * rowsPerPage + index + 1;
          return (
            <div className="flex flex-col items-center">
              <p className="text-bold text-small">{stt}</p>
            </div>
          );
        case "hoTen":
          return (
            <div className="flex flex-col items-center">
              <p className="text-bold text-small capitalize">{cellValue}</p>
            </div>
          );
        case "chuyenKhoa":
          return (
            <div className="flex flex-col items-center">
              <p className="text-bold text-small capitalize">{cellValue}</p>
            </div>
          );
        case "trangThai":
          const statusInfo = getStatusInfo(doctor.trangThai);
          return (
            <div className="flex flex-col items-center">
              <Chip
                className="capitalize"
                color={statusInfo.color}
                size="sm"
                variant="flat"
              >
                {statusInfo.label}
              </Chip>
            </div>
          );
        case "createdAt":
          return (
            <div className="flex flex-col items-center">
              <p className="text-bold text-small">
                {new Date(cellValue as string).toLocaleDateString("vi-VN")}
              </p>
            </div>
          );
        case "actions":
          return (
            <div className="relative flex items-center justify-center gap-2">
              <Tooltip content="Chỉnh sửa">
                <span
                  onClick={() => handleEdit(doctor._id)}
                  className="text-lg text-default-400 cursor-pointer active:opacity-50"
                >
                  <EditIcon />
                </span>
              </Tooltip>
              <Tooltip color="danger" content="Xóa">
                <span
                  className="text-lg text-danger cursor-pointer active:opacity-50"
                  onClick={() => handleDelete(doctor._id)}
                >
                  <DeleteIcon />
                </span>
              </Tooltip>
            </div>
          );
        default:
          return cellValue;
      }
    },
    [items, page, rowsPerPage]
  );

  // Loading state
  if (!mounted || loading) {
    return (
      <div className="min-h-[650px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-default-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Table
        aria-label="Danh sách bác sĩ"
        isHeaderSticky
        bottomContent={bottomContent}
        bottomContentPlacement="outside"
        classNames={{
          wrapper: "min-h-[550px]",
        }}
        selectedKeys={selectedKeys}
        selectionMode="multiple"
        topContent={topContent}
        topContentPlacement="outside"
        onSelectionChange={setSelectedKeys}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn
              key={column.key}
              align="center"
              className="text-center"
              width="20%"
            >
              {column.label}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody emptyContent={"Không tìm thấy bác sĩ nào."} items={items}>
          {(item) => (
            <TableRow key={item._id}>
              {(columnKey) => (
                <TableCell className="pt-5">
                  {renderCell(item, columnKey)}
                </TableCell>
              )}
            </TableRow>
          )}
        </TableBody>
      </Table>
      <DoctorForm isOpen={isOpen} onClose={onClose} onSuccess={fetchDoctors} />
      <EditDoctor
        isOpen={isEditOpen}
        onClose={handleEditClose}
        onSuccess={fetchDoctors}
        doctorId={editingDoctorId}
      />
    </>
  );
};

export default DoctorsTable;
