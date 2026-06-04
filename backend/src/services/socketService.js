/**
 * Socket.io Service — Realtime events for DinHaoHoc
 *
 * Events:
 * - teacher:stats-update    → Gửi khi có học viên mới enroll / hoàn thành bài
 * - student:progress-update  → Gửi khi progress thay đổi
 * - admin:notification       → Gửi khi có khóa học mới pending approval
 */

import jwt from 'jsonwebtoken';
import config from '../config/index.js';

const connectedTeachers = new Map(); // teacherId → socket
const connectedStudents = new Map(); // studentId → socket
const connectedAdmins = new Map();   // adminId → socket

function setupSocket(io) {
  // Middleware: xác thực JWT token từ handshake
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      socket.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, config.jwt?.secret);
      socket.user = decoded;
      next();
    } catch {
      socket.user = null;
      next();
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;

    // ── Teacher: join teacher room ────────────────────────────────────────────
    if (user?.role === 'teacher') {
      const room = `teacher:${user.userId}`;
      socket.join(room);
      connectedTeachers.set(user.userId, socket);
      console.log(`[Socket] Teacher connected: ${user.userId}`);

      // Gửi stats hiện tại khi kết nối
      socket.emit('teacher:stats-update', { type: 'connected' });
    }

    // ── Student: join student + course rooms ──────────────────────────────────
    if (user?.role === 'student') {
      const room = `student:${user.userId}`;
      socket.join(room);
      connectedStudents.set(user.userId, socket);
      console.log(`[Socket] Student connected: ${user.userId}`);
    }

    // ── Admin: join admin room ────────────────────────────────────────────────
    if (user?.role === 'admin') {
      const room = `admin`;
      socket.join(room);
      connectedAdmins.set(user.userId, socket);
      console.log(`[Socket] Admin connected: ${user.userId}`);
    }

    // ── Student: join course room for progress updates ─────────────────────────
    socket.on('student:join-course', (data) => {
      const { courseId } = data;
      if (courseId) {
        socket.join(`course:${courseId}`);
        console.log(`[Socket] Student ${user?.userId} joined course room: ${courseId}`);
      }
    });

    socket.on('student:leave-course', (data) => {
      const { courseId } = data;
      if (courseId) {
        socket.leave(`course:${courseId}`);
      }
    });

    // ── Teacher: join course room ─────────────────────────────────────────────
    socket.on('teacher:join-course', (data) => {
      const { courseId } = data;
      if (courseId) {
        socket.join(`course:${courseId}`);
        console.log(`[Socket] Teacher ${user?.userId} joined course room: ${courseId}`);
      }
    });

    // ── Disconnect ────────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      if (user?.role === 'teacher') {
        connectedTeachers.delete(user.userId);
        console.log(`[Socket] Teacher disconnected: ${user.userId}`);
      }
      if (user?.role === 'student') {
        connectedStudents.delete(user.userId);
        console.log(`[Socket] Student disconnected: ${user.userId}`);
      }
      if (user?.role === 'admin') {
        connectedAdmins.delete(user.userId);
        console.log(`[Socket] Admin disconnected: ${user.userId}`);
      }
    });
  });
}

// ─── Public Emit Functions ───────────────────────────────────────────────────────

/**
 * Gửi thống kê đến teacher dashboard khi có thay đổi
 * Call this in enrollmentService.js when a new enrollment happens
 */
function emitTeacherStatsUpdate(teacherId, stats) {
  if (!global._io) return;
  global._io.to(`teacher:${teacherId}`).emit('teacher:stats-update', {
    ...stats,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Gửi thông báo đến admin khi có khóa học mới pending
 * Call this in courseService.js when a course is submitted for review
 */
function emitAdminNotification(notification) {
  if (!global._io) return;
  global._io.to('admin').emit('admin:notification', {
    ...notification,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Gửi cập nhật progress đến student khi hoàn thành lesson
 * Call this in enrollmentService.js when a lesson is marked complete
 */
function emitStudentProgressUpdate(studentId, courseId, progressData) {
  if (!global._io) return;
  global._io.to(`student:${studentId}`).emit('student:progress-update', {
    courseId,
    ...progressData,
    timestamp: new Date().toISOString(),
  });
}

export {
  setupSocket,
  emitTeacherStatsUpdate,
  emitAdminNotification,
  emitStudentProgressUpdate,
};
