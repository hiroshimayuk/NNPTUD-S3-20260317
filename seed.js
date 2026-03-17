/**
 * Script seed database - Tạo role mặc định cho NNPTUD-S3
 * Chạy: node seed.js
 * MongoDB sẽ tự động tạo database NNPTUD-S3 khi insert lần đầu
 */
const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

const Role = mongoose.model('role', roleSchema);

async function seed() {
    try {
        await mongoose.connect('mongodb://localhost:27017/NNPTUD-S3');
        console.log('✅ Kết nối MongoDB thành công!');
        console.log('📦 Database NNPTUD-S3 đã được tạo tự động!');

        // Tạo các role mặc định
        const roles = [
            { name: 'admin' },
            { name: 'user' },
            { name: 'moderator' }
        ];

        for (const roleData of roles) {
            const existing = await Role.findOne({ name: roleData.name });
            if (!existing) {
                const role = new Role(roleData);
                await role.save();
                console.log(`✅ Tạo role: ${roleData.name} - ID: ${role._id}`);
            } else {
                console.log(`⚠️  Role đã tồn tại: ${roleData.name} - ID: ${existing._id}`);
            }
        }

        const allRoles = await Role.find();
        console.log('\n📋 Danh sách roles trong database:');
        allRoles.forEach(r => {
            console.log(`   - ${r.name}: ${r._id}`);
        });

        // In ra ID của role "user" để dùng trong register
        const userRole = allRoles.find(r => r.name === 'user');
        if (userRole) {
            console.log(`\n💡 Cập nhật DEFAULT_ROLE_ID trong routes/auth.js thành: "${userRole._id}"`);
        }

        await mongoose.disconnect();
        console.log('\n✅ Seed hoàn thành!');
    } catch (err) {
        console.error('❌ Lỗi:', err.message);
        process.exit(1);
    }
}

seed();
