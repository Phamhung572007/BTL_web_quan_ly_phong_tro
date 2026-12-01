import api from './api';

// Xin chữ ký từ backend rồi tải ảnh trực tiếp lên Cloudinary.
// API secret không bao giờ được gửi xuống trình duyệt.
export const uploadNhieuAnhApi = async (danhSachFile) => {
  const files = Array.from(danhSachFile || []);
  if (files.length === 0) return { success: true, data: [] };
  if (files.length > 5) throw new Error('Mỗi lần chỉ tải tối đa 5 ảnh.');

  const urls = await Promise.all(files.map(async (file) => {
    if (!file.type.startsWith('image/')) throw new Error('Tệp được chọn không phải ảnh.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Mỗi ảnh phải nhỏ hơn hoặc bằng 5 MB.');

    const response = await api.post('/upload/signature');
    const signature = response.data;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signature.apiKey);
    formData.append('timestamp', String(signature.timestamp));
    formData.append('folder', signature.folder);
    formData.append('signature', signature.signature);

    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
      { method: 'POST', body: formData },
    );
    const uploadResult = await uploadResponse.json();
    if (!uploadResponse.ok) {
      throw new Error(uploadResult.error?.message || 'Cloudinary tải ảnh lên thất bại.');
    }
    return uploadResult.secure_url;
  }));

  return { success: true, data: urls };
};

//hàm tiện ích chuyển đường dẫn tương đối (/uploads/...) thành URL đầy đủ để gắn vào thẻ <img>
export const layUrlAnh = (duongDan) => {
  if (!duongDan) return '';
  if (duongDan.startsWith('http')) return duongDan;
  const serverUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
  return `${serverUrl}${duongDan}`;
};
