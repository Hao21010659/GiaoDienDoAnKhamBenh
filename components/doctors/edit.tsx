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

interface EditDoctorProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  doctorId: string | null;
}

const EditDoctor: React.FC<EditDoctorProps> = ({
  isOpen,
  onClose,
  onSuccess,
  doctorId,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [formData, setFormData] = useState({
    hoTen: "",
    chuyenKhoa: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch doctor data when modal opens
  useEffect(() => {
    if (isOpen && doctorId) {
      fetchDoctorData();
    }
  }, [isOpen, doctorId]);

  const fetchDoctorData = async () => {
    if (!doctorId) return;

    setLoadingData(true);
    try {
      const res = await fetch(
        buildApiUrl(API_CONFIG.ENDPOINTS.BACSI.GET_BY_ID(doctorId))
      );
      const result = await res.json();

      if (res.ok && result.data) {
        setFormData({
          hoTen: result.data.hoTen || "",
          chuyenKhoa: result.data.chuyenKhoa || "",
        });
      } else {
        console.error("Lỗi khi tải thông tin bác sĩ");
        alert("Không thể tải thông tin bác sĩ");
      }
    } catch (err) {
      console.error("Lỗi khi tải thông tin bác sĩ:", err);
      alert("Có lỗi xảy ra khi tải thông tin bác sĩ");
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.hoTen.trim() || !formData.chuyenKhoa.trim()) {
      alert("Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (!doctorId) {
      alert("Không tìm thấy ID bác sĩ");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(API_CONFIG.ENDPOINTS.BACSI.UPDATE(doctorId)),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (res.ok) {
        console.log("Đã cập nhật bác sĩ thành công");
        handleClose();
        if (onSuccess) {
          onSuccess();
        }
        alert("Cập nhật bác sĩ thành công!");
      } else {
        const errorData = await res.json();
        console.error("Lỗi khi cập nhật bác sĩ:", errorData);
        alert(errorData.message || "Có lỗi xảy ra khi cập nhật bác sĩ");
      }
    } catch (err) {
      console.error("Lỗi khi cập nhật bác sĩ:", err);
      alert("Có lỗi xảy ra khi cập nhật bác sĩ");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      hoTen: "",
      chuyenKhoa: "",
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
            <ModalHeader className="flex flex-col gap-1">
              Chỉnh sửa thông tin bác sĩ
            </ModalHeader>
            <ModalBody>
              {loadingData ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  <span className="ml-2">Đang tải thông tin...</span>
                </div>
              ) : (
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

export default EditDoctor;
