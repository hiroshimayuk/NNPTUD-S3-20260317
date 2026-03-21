# NNPTUD - Buổi 3 (17/03/2026)

**Họ và tên:** Nguyễn Hoàng Anh  
**MSSV:** 2280600079

---

## 📋 Nội dung thực hiện

### 1. Kết nối MongoDB
- Database: `NNPTUD-S3` (tự động tạo khi insert lần đầu)
- Kết nối tại: `mongodb://localhost:27017/NNPTUD-S3`

### 2. JWT RS256 (2048-bit RSA)
- Chuyển JWT từ HS256 sang **RS256** với cặp khóa RSA 2048-bit
- `private.key` → dùng để **ký** token khi đăng nhập
- `public.key` → dùng để **xác thực** token khi gọi API bảo mật

### 3. API Authentication

| Method | Endpoint | Mô tả | Yêu cầu |
|--------|----------|-------|---------|
| POST | `/api/v1/auth/register` | Đăng ký tài khoản | - |
| POST | `/api/v1/auth/login` | Đăng nhập, trả về JWT token | - |
| GET  | `/api/v1/auth/me` | Lấy thông tin user hiện tại | 🔐 Token |
| POST | `/api/v1/auth/change-password` | Đổi mật khẩu | 🔐 Token |
| POST | `/api/v1/auth/logout` | Đăng xuất | 🔐 Token |

### 4. Hàm `changePassword`
- **Yêu cầu đăng nhập** (Bearer Token)
- Gồm 2 trường: `oldPassword` và `newPassword`
- **Validate `newPassword`:**
  - Tối thiểu 8 ký tự
  - Ít nhất 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt
  - Không được trùng với `oldPassword`

### 5. API Quản lý Sản phẩm & Kho hàng (Product & Inventory)

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/v1/products` | Tạo sản phẩm mới (Tự động tạo document Inventory tương ứng) |
| GET  | `/api/v1/inventories` | Lấy danh sách toàn bộ Inventory (kèm chi tiết Product) |
| GET  | `/api/v1/inventories/:id` | Lấy chi tiết một thông tin Inventory theo ID |
| POST | `/api/v1/inventories/add_stock` | Nhập thêm số lượng vào kho (truyền `product` ID và `quantity`) |
| POST | `/api/v1/inventories/remove_stock` | Xuất bớt số lượng khỏi kho (truyền `product` ID và `quantity`) |
| POST | `/api/v1/inventories/reservation` | Đặt trước (reserve) lượng hàng hóa tương ứng |
| POST | `/api/v1/inventories/sold` | Xác nhận đã bán hàng hóa (cập nhật `soldCount`) |

---

## 🖼️ Hình ảnh minh họa

### Đăng ký tài khoản (Register)
`POST /api/v1/auth/register`

![Register API](images/register.png)

---

### Đăng nhập (Login)
`POST /api/v1/auth/login` → Trả về JWT token RS256

![Login API](images/login.png)

---

### Lấy thông tin user (/me)
`GET /api/v1/auth/me` → Yêu cầu Bearer Token

![Get Me API](images/me.png)

---

### Tạo Sản phẩm mới (Create Product)
`POST /api/v1/products` → Tự động tạo `Inventory` tương ứng cho sản phẩm

![Create Product](images/create_product.png)

---

### Xem danh sách Kho hàng (Get Inventories)
`GET /api/v1/inventories`

![Get Inventories](images/get_inventories.png)

---

### Chi tiết một Kho hàng (Get Inventory by ID)
`GET /api/v1/inventories/:id`

![Get Inventory](images/get_inventory.png)

---

### Nhập kho (Add Stock)
`POST /api/v1/inventories/add_stock`

![Add Stock](images/add_stock.png)

---

### Xuất kho (Remove Stock)
`POST /api/v1/inventories/remove_stock`

![Remove Stock](images/remove_stock.png)

---

### Đặt trước hàng hóa (Reservation)
`POST /api/v1/inventories/reservation`

![Reservation](images/reservation.png)

---

### Xác nhận đã bán (Sold)
`POST /api/v1/inventories/sold`

![Sold](images/sold.png)

---

## 🔑 Cặp khóa RSA 2048-bit

File `private.key` và `public.key` được tạo bằng Node.js `crypto` module:

```javascript
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});
```

## 🚀 Cài đặt & Chạy

```bash
# Cài dependencies
npm install

# Tạo khóa RSA
node generate-keys.js

# Seed database (tạo roles mặc định)
node seed.js

# Chạy server
npm start
```
