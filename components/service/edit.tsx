import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
} from "@heroui/react";
import { buildApiUrl, API_CONFIG } from "@/config/api";

interface EditServiceProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  serviceId: string | null;
}

const EditService: React.FC<EditServiceProps> = ({
  isOpen,
  onClose,
  onSuccess,
  serviceId,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [formData, setFormData] = useState({
    tenDichVu: "",
    moTa: "",
    giaTien: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch service data when modal opens
  useEffect(() => {
    if (isOpen && serviceId) {
      fetchServiceData();
    }
  }, [isOpen, serviceId]);

  const fetchServiceData = async () => {
    if (!serviceId) return;

    setLoadingData(true);
    try {
      const res = await fetch(
        buildApiUrl(API_CONFIG.ENDPOINTS.DICHVU.GET_BY_ID(serviceId))
      );
      const result = await res.json();

      if (res.ok && result.data) {
        setFormData({
          tenDichVu: result.data.tenDichVu || "",
          moTa: result.data.moTa || "",
          giaTien: result.data.giaTien?.toString() || "",
        });
      } else {
        console.error("Lỗi khi tải thông tin dịch vụ");
        alert("Không thể tải thông tin dịch vụ");
      }
    } catch (err) {
      console.error("Lỗi khi tải thông tin dịch vụ:", err);
      alert("Có lỗi xảy ra khi tải thông tin dịch vụ");
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.tenDichVu.trim() || !formData.giaTien.trim()) {
      alert("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    // Validate giá tiền
    const giaNumber = Number(formData.giaTien);
    if (isNaN(giaNumber) || giaNumber <= 0) {
      alert("Giá tiền phải là số dương");
      return;
    }

    if (!serviceId) {
      alert("Không tìm thấy ID dịch vụ");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(API_CONFIG.ENDPOINTS.DICHVU.UPDATE(serviceId)),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tenDichVu: formData.tenDichVu.trim(),
            moTa: formData.moTa.trim(),
            giaTien: giaNumber,
          }),
        }
      );

      if (res.ok) {
        console.log("Đã cập nhật dịch vụ thành công");
        handleClose();
        if (onSuccess) {
          onSuccess();
        }
        alert("Cập nhật dịch vụ thành công!");
      } else {
        const errorData = await res.json();
        console.error("Lỗi khi cập nhật dịch vụ:", errorData);
        alert(errorData.message || "Có lỗi xảy ra khi cập nhật dịch vụ");
      }
    } catch (err) {
      console.error("Lỗi khi cập nhật dịch vụ:", err);
      alert("Có lỗi xảy ra khi cập nhật dịch vụ");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      tenDichVu: "",
      moTa: "",
      giaTien: "",
    });
    onClose();
  };

  const handleGiaTienChange = (value: string) => {
    // Chỉ cho phép số và dấu chấm
    const regex = /^\d*\.?\d*$/;
    if (regex.test(value) || value === "") {
      setFormData({ ...formData, giaTien: value });
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Chỉnh sửa thông tin dịch vụ
            </ModalHeader>
            <ModalBody>
              {loadingData ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  <span className="ml-2">Đang tải thông tin...</span>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <Input
                    autoFocus
                    label="Tên dịch vụ *"
                    placeholder="Nhập tên dịch vụ"
                    variant="bordered"
                    value={formData.tenDichVu}
                    onChange={(e) =>
                      setFormData({ ...formData, tenDichVu: e.target.value })
                    }
                  />
                  <Textarea
                    label="Mô tả"
                    placeholder="Nhập mô tả dịch vụ"
                    variant="bordered"
                    value={formData.moTa}
                    onChange={(e) =>
                      setFormData({ ...formData, moTa: e.target.value })
                    }
                    minRows={3}
                    maxRows={5}
                  />
                  <Input
                    label="Giá tiền (VNĐ) *"
                    placeholder="Nhập giá tiền"
                    variant="bordered"
                    value={formData.giaTien}
                    onChange={(e) => handleGiaTienChange(e.target.value)}
                    startContent={
                      <div className="pointer-events-none flex items-center">
                        <span className="text-default-400 text-small">₫</span>
                      </div>
                    }
                  />
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button
                color="danger"
                variant="flat"
                onPress={handleClose}
                disabled={loading || loadingData}
              >
                Hủy
              </Button>
              <Button
                color="primary"
                onPress={handleSubmit}
                isLoading={loading}
                disabled={loadingData}
              >
                Cập nhật
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default EditService;
