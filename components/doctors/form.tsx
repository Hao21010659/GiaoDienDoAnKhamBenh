import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
} from "@heroui/react";
import { buildApiUrl, API_CONFIG } from "@/config/api";

interface DoctorFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
}

const DoctorForm: React.FC<DoctorFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = "Thêm bác sĩ mới",
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    hoTen: "",
    chuyenKhoa: "",
    ngaySinh: "",
    queQuan: "",
    soDienThoai: "",
    email: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async () => {
    if (!formData.hoTen.trim() || !formData.chuyenKhoa.trim()) {
      alert("Vui lòng điền đầy đủ thông tin");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(buildApiUrl(API_CONFIG.ENDPOINTS.BACSI.CREATE), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        console.log("Đã thêm bác sĩ thành công");
        setFormData({
          hoTen: "",
          chuyenKhoa: "",
          ngaySinh: "",
          queQuan: "",
          soDienThoai: "",
          email: "",
        });
        onClose();
        if (onSuccess) {
          onSuccess();
        }
      } else {
        console.error("Lỗi khi thêm bác sĩ");
        alert("Có lỗi xảy ra khi thêm bác sĩ");
      }
    } catch (err) {
      console.error("Lỗi khi thêm bác sĩ:", err);
      alert("Có lỗi xảy ra khi thêm bác sĩ");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      hoTen: "",
      chuyenKhoa: "",
      ngaySinh: "",
      queQuan: "",
      soDienThoai: "",
      email: "",
    });
    onClose();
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
              <div className="grid grid-cols-2 gap-4">
                <Input
                  autoFocus
                  label="Tên bác sĩ"
                  placeholder="Nhập tên bác sĩ"
                  variant="bordered"
                  value={formData.hoTen}
                  onChange={(e) =>
                    setFormData({ ...formData, hoTen: e.target.value })
                  }
                />
                <Input
                  label="Chuyên khoa"
                  placeholder="Nhập chuyên khoa"
                  variant="bordered"
                  value={formData.chuyenKhoa}
                  onChange={(e) =>
                    setFormData({ ...formData, chuyenKhoa: e.target.value })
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

export default DoctorForm;
