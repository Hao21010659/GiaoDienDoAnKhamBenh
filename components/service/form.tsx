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

interface ServiceFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
}

const ServiceForm: React.FC<ServiceFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = "Thêm dịch vụ mới",
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tenDichVu: "",
    moTa: "",
    giaTien: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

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

    setLoading(true);
    try {
      const res = await fetch(buildApiUrl(API_CONFIG.ENDPOINTS.DICHVU.CREATE), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tenDichVu: formData.tenDichVu.trim(),
          moTa: formData.moTa.trim(),
          giaTien: giaNumber,
        }),
      });

      if (res.ok) {
        console.log("Đã thêm dịch vụ thành công");
        setFormData({
          tenDichVu: "",
          moTa: "",
          giaTien: "",
        });
        onClose();
        if (onSuccess) {
          onSuccess();
        }
        alert("Thêm dịch vụ thành công!");
      } else {
        const errorData = await res.json();
        console.error("Lỗi khi thêm dịch vụ:", errorData);
        alert(errorData.message || "Có lỗi xảy ra khi thêm dịch vụ");
      }
    } catch (err) {
      console.error("Lỗi khi thêm dịch vụ:", err);
      alert("Có lỗi xảy ra khi thêm dịch vụ");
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
            <ModalHeader className="flex flex-col gap-1">{title}</ModalHeader>
            <ModalBody>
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
            </ModalBody>
            <ModalFooter>
              <Button
                color="danger"
                variant="flat"
                onPress={handleClose}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button
                color="primary"
                onPress={handleSubmit}
                isLoading={loading}
              >
                Thêm
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ServiceForm;
