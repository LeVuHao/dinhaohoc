import multer from "multer";
import {
  taoKhoaHoc,
  layKhoaHocCuaGiaoVien,
  layKhoaHocTheoId,
  capNhatKhoaHoc,
  xoaKhoaHoc,
  guiDuyetKhoaHoc,
  themChuong,
  layDanhSachChuong,
  capNhatChuong,
  xoaChuong,
  themBaiHoc,
  layDanhSachBaiHoc,
  capNhatBaiHoc,
  xoaBaiHoc,
  themBaiTap,
  layDanhSachBaiTap as layDanhSachBaiTapService,
  layBaiTapTheoId,
  capNhatBaiTap,
  xoaBaiTap,
  layHocVienKhoaHoc,
  camHocVien,
  moiHocVienMienPhi,
  layDashboardGiaoVien,
} from "../services/courseService.js";
import { uploadToCloudinary } from "../services/uploadService.js";
import {
  createCourseSchema,
  updateCourseSchema,
  createChapterSchema,
  updateChapterSchema,
  createLessonSchema,
  updateLessonSchema,
  createExerciseSchema,
  updateExerciseSchema,
  submitReviewSchema,
  paginationSchema,
} from "../utils/courseValidation.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf",
      "video/mp4",
      "video/mpeg",
      "video/webm",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Loại file không được hỗ trợ"));
    }
  },
});

function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }
    req.validatedBody = parsed.data;
    next();
  };
}

function validateQuery(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }
    req.validatedQuery = parsed.data;
    next();
  };
}

async function layDashboard(req, res, next) {
  try {
    const stats = await layDashboardGiaoVien(req.user.userId);
    res.json({
      success: true,
      message: "Lấy dashboard thành công",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

async function layDanhSachKhoaHoc(req, res, next) {
  try {
    const result = await layKhoaHocCuaGiaoVien(
      req.user.userId,
      req.validatedQuery,
    );
    res.json({
      success: true,
      message: "Lấy danh sách khóa học thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function taoKhoaHocHandler(req, res, next) {
  try {
    const khoaHoc = await taoKhoaHoc(req.user.userId, req.validatedBody);
    res.status(201).json({
      success: true,
      message: "Tạo khóa học thành công",
      data: khoaHoc,
    });
  } catch (error) {
    next(error);
  }
}

async function layKhoaHoc(req, res, next) {
  try {
    const khoaHoc = await layKhoaHocTheoId(req.params.id);
    res.json({
      success: true,
      message: "Lấy khóa học thành công",
      data: { course: khoaHoc },
    });
  } catch (error) {
    next(error);
  }
}

async function capNhatKhoaHocHandler(req, res, next) {
  try {
    const khoaHoc = await capNhatKhoaHoc(
      req.params.id,
      req.user.userId,
      req.validatedBody,
    );
    res.json({
      success: true,
      message: "Cập nhật khóa học thành công",
      data: khoaHoc,
    });
  } catch (error) {
    next(error);
  }
}

async function xoaKhoaHocHandler(req, res, next) {
  try {
    await xoaKhoaHoc(req.params.id, req.user.userId);
    res.json({ success: true, message: "Xóa khóa học thành công" });
  } catch (error) {
    next(error);
  }
}

async function guiDuyetHandler(req, res, next) {
  try {
    const khoaHoc = await guiDuyetKhoaHoc(
      req.params.id,
      req.user.userId,
      req.body.notes || "",
    );
    res.json({
      success: true,
      message: "Đã gửi khóa học để duyệt",
      data: khoaHoc,
    });
  } catch (error) {
    next(error);
  }
}

async function uploadFile(req, res, next) {
  try {
    if (!req.file) {
      const err = new Error("Không có file được upload");
      err.statusCode = 400;
      return next(err);
    }

    const folderMap = {
      thumbnail: "dinhaohoc/courses/thumbnails",
      document: "dinhaohoc/courses/documents",
      video: "dinhaohoc/courses/videos",
      avatar: "dinhaohoc/avatars",
    };
    const folder = folderMap[req.body.type] || "dinhaohoc/misc";

    const result = await uploadToCloudinary(req.file, folder);
    res.json({ success: true, message: "Upload thành công", data: result });
  } catch (error) {
    if (error.message === "Cloudinary chưa được cấu hình") {
      const err = new Error(
        "Cloudinary chưa được cấu hình. Vui lòng thêm CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET vào .env",
      );
      err.statusCode = 503;
      return next(err);
    }
    next(error);
  }
}

async function themChuongHandler(req, res, next) {
  try {
    const chuong = await themChuong(
      req.params.courseId,
      req.user.userId,
      req.validatedBody,
    );
    res
      .status(201)
      .json({ success: true, message: "Thêm chương thành công", data: chuong });
  } catch (error) {
    next(error);
  }
}

async function layChuongVaBaiHoc(req, res, next) {
  try {
    const chapters = await layDanhSachChuong(
      req.params.courseId,
      req.user.userId,
    );
    res.json({
      success: true,
      message: "Lấy cấu trúc chương thành công",
      data: { chapters },
    });
  } catch (error) {
    next(error);
  }
}

async function capNhatChuongHandler(req, res, next) {
  try {
    const chuong = await capNhatChuong(
      req.params.chapterId,
      req.user.userId,
      req.validatedBody,
    );
    res.json({
      success: true,
      message: "Cập nhật chương thành công",
      data: chuong,
    });
  } catch (error) {
    next(error);
  }
}

async function xoaChuongHandler(req, res, next) {
  try {
    await xoaChuong(req.params.chapterId, req.user.userId);
    res.json({ success: true, message: "Xóa chương thành công" });
  } catch (error) {
    next(error);
  }
}

async function themBaiHocHandler(req, res, next) {
  try {
    const baiHoc = await themBaiHoc(
      req.params.chapterId,
      req.user.userId,
      req.validatedBody,
    );
    res.status(201).json({
      success: true,
      message: "Thêm bài học thành công",
      data: baiHoc,
    });
  } catch (error) {
    next(error);
  }
}

async function capNhatBaiHocHandler(req, res, next) {
  try {
    const baiHoc = await capNhatBaiHoc(
      req.params.lessonId,
      req.user.userId,
      req.validatedBody,
    );
    res.json({
      success: true,
      message: "Cập nhật bài học thành công",
      data: baiHoc,
    });
  } catch (error) {
    next(error);
  }
}

async function xoaBaiHocHandler(req, res, next) {
  try {
    await xoaBaiHoc(req.params.lessonId, req.user.userId);
    res.json({ success: true, message: "Xóa bài học thành công" });
  } catch (error) {
    next(error);
  }
}

async function themBaiTapHandler(req, res, next) {
  try {
    const baiTap = await themBaiTap(
      req.params.lessonId,
      req.user.userId,
      req.validatedBody,
    );
    res.status(201).json({
      success: true,
      message: "Thêm bài tập thành công",
      data: baiTap,
    });
  } catch (error) {
    next(error);
  }
}

async function layDanhSachBaiTap(req, res, next) {
  try {
    const exercises = await layDanhSachBaiTapService(
      req.params.lessonId,
      req.user.userId,
    );
    res.json({
      success: true,
      message: "Lấy danh sách bài tập thành công",
      data: { exercises },
    });
  } catch (error) {
    next(error);
  }
}

async function layBaiTap(req, res, next) {
  try {
    const baiTap = await layBaiTapTheoId(
      req.params.exerciseId,
      req.user.userId,
    );
    res.json({
      success: true,
      message: "Lấy bài tập thành công",
      data: baiTap,
    });
  } catch (error) {
    next(error);
  }
}

async function capNhatBaiTapHandler(req, res, next) {
  try {
    const baiTap = await capNhatBaiTap(
      req.params.exerciseId,
      req.user.userId,
      req.validatedBody,
    );
    res.json({
      success: true,
      message: "Cập nhật bài tập thành công",
      data: baiTap,
    });
  } catch (error) {
    next(error);
  }
}

async function xoaBaiTapHandler(req, res, next) {
  try {
    await xoaBaiTap(req.params.exerciseId, req.user.userId);
    res.json({ success: true, message: "Xóa bài tập thành công" });
  } catch (error) {
    next(error);
  }
}

async function layHocVien(req, res, next) {
  try {
    const enrollments = await layHocVienKhoaHoc(
      req.params.courseId,
      req.user.userId,
    );
    res.json({
      success: true,
      message: "Lấy danh sách học viên thành công",
      data: { enrollments },
    });
  } catch (error) {
    next(error);
  }
}

async function camHocVienHandler(req, res, next) {
  try {
    const result = await camHocVien(
      req.params.courseId,
      req.params.studentId,
      req.user.userId,
    );
    res.json({
      success: true,
      message: "Đã cấm học viên khỏi khóa học",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function moiHocVienHandler(req, res, next) {
  try {
    const result = await moiHocVienMienPhi(
      req.params.courseId,
      req.params.studentId,
      req.user.userId,
    );
    res.json({
      success: true,
      message: "Đã mời học viên học miễn phí",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export {
  upload,
  validate,
  validateQuery,
  layDashboard,
  layDanhSachKhoaHoc,
  taoKhoaHocHandler,
  layKhoaHoc,
  capNhatKhoaHocHandler,
  xoaKhoaHocHandler,
  guiDuyetHandler,
  uploadFile,
  themChuongHandler,
  layChuongVaBaiHoc,
  capNhatChuongHandler,
  xoaChuongHandler,
  themBaiHocHandler,
  capNhatBaiHocHandler,
  xoaBaiHocHandler,
  themBaiTapHandler,
  layDanhSachBaiTap,
  layBaiTap,
  capNhatBaiTapHandler,
  xoaBaiTapHandler,
  layHocVien,
  camHocVienHandler,
  moiHocVienHandler,
  createCourseSchema,
  updateCourseSchema,
  createChapterSchema,
  updateChapterSchema,
  createLessonSchema,
  updateLessonSchema,
  createExerciseSchema,
  updateExerciseSchema,
  submitReviewSchema,
  paginationSchema,
};
