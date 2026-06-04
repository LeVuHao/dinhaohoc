import Course from "../models/Course.js";
import Chapter from "../models/Chapter.js";
import Lesson from "../models/Lesson.js";
import Exercise from "../models/Exercise.js";
import Enrollment from "../models/Enrollment.js";

async function taoKhoaHoc(teacherId, data) {
  const khoaHoc = await Course.create({
    ...data,
    instructor: teacherId,
    status: "draft",
  });

  return khoaHoc.populate("instructor", "name email avatar");
}

async function layKhoaHocCuaGiaoVien(teacherId, options = {}) {
  const {
    page = 1,
    limit = 10,
    status,
    search,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = options;

  const query = { instructor: teacherId };
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];
  }

  const total = await Course.countDocuments(query);
  const khoaHocs = await Course.find(query)
    .populate("instructor", "name email avatar")
    .sort({ [sortBy]: sortOrder })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return {
    courses: khoaHocs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function layKhoaHocTheoId(khoaHocId) {
  const khoaHoc = await Course.findById(khoaHocId).populate(
    "instructor",
    "name email avatar bio",
  );
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học");
    err.statusCode = 404;
    throw err;
  }
  return khoaHoc;
}

async function capNhatKhoaHoc(khoaHocId, teacherId, data) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error(
      "Không tìm thấy khóa học hoặc bạn không có quyền sửa",
    );
    err.statusCode = 404;
    throw err;
  }

  if (
    khoaHoc.status === "published" ||
    khoaHoc.status === "banned" ||
    khoaHoc.status === "locked"
  ) {
    const err = new Error(
      "Không thể sửa khóa học đã được xuất bản hoặc bị khóa",
    );
    err.statusCode = 400;
    throw err;
  }

  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined) khoaHoc[key] = data[key];
  });

  await khoaHoc.save();
  return khoaHoc.populate("instructor", "name email avatar");
}

async function xoaKhoaHoc(khoaHocId, teacherId) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error(
      "Không tìm thấy khóa học hoặc bạn không có quyền xóa",
    );
    err.statusCode = 404;
    throw err;
  }

  if (khoaHoc.totalStudents > 0) {
    const err = new Error("Không thể xóa khóa học đã có học viên");
    err.statusCode = 400;
    throw err;
  }

  await Exercise.deleteMany({ course: khoaHocId });
  const chapters = await Chapter.find({ course: khoaHocId });
  const chapterIds = chapters.map((c) => c._id);
  await Lesson.deleteMany({ chapter: { $in: chapterIds } });
  await Chapter.deleteMany({ course: khoaHocId });
  await Course.deleteOne({ _id: khoaHocId });

  return { message: "Xóa khóa học thành công" };
}

async function guiDuyetKhoaHoc(khoaHocId, teacherId, notes = "") {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học");
    err.statusCode = 404;
    throw err;
  }

  if (khoaHoc.status !== "draft" && khoaHoc.status !== "rejected") {
    const err = new Error(
      "Chỉ khóa học ở trạng thái nháp hoặc bị từ chối mới có thể gửi duyệt",
    );
    err.statusCode = 400;
    throw err;
  }

  if (!khoaHoc.thumbnail) {
    const err = new Error("Vui lòng thêm thumbnail trước khi gửi duyệt");
    err.statusCode = 400;
    throw err;
  }

  const chapters = await Chapter.find({ course: khoaHocId });
  if (chapters.length === 0) {
    const err = new Error("Vui lòng thêm ít nhất 1 chương trước khi gửi duyệt");
    err.statusCode = 400;
    throw err;
  }

  const lessonsCount = await Lesson.countDocuments({ course: khoaHocId });
  if (lessonsCount === 0) {
    const err = new Error(
      "Vui lòng thêm ít nhất 1 bài học trước khi gửi duyệt",
    );
    err.statusCode = 400;
    throw err;
  }

  khoaHoc.status = "pending";
  khoaHoc.rejectionReason = "";
  khoaHoc._reviewNotes = notes;
  await khoaHoc.save();

  return khoaHoc.populate("instructor", "name email avatar");
}

async function themChuong(khoaHocId, teacherId, data) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học hoặc bạn không có quyền");
    err.statusCode = 404;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể thêm chương vào khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  const maxOrder = await Chapter.findOne({ course: khoaHocId })
    .sort({ order: -1 })
    .select("order");
  const order =
    data.order !== undefined ? data.order : (maxOrder?.order ?? -1) + 1;

  const chuong = await Chapter.create({
    ...data,
    course: khoaHocId,
    order,
  });

  return chuong;
}

async function layDanhSachChuong(khoaHocId, teacherId) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học");
    err.statusCode = 404;
    throw err;
  }

  const chapters = await Chapter.find({ course: khoaHocId })
    .sort({ order: 1 })
    .lean();

  const lessons = await Lesson.find({ course: khoaHocId })
    .sort({ chapter: 1, order: 1 })
    .lean();

  const exercises = await Exercise.find({ course: khoaHocId }).lean();

  const chaptersWithLessons = chapters.map((chapter) => ({
    ...chapter,
    lessons: lessons.filter(
      (l) => l.chapter.toString() === chapter._id.toString(),
    ),
    exercises: exercises.filter((e) =>
      lessons.some(
        (l) =>
          l._id.toString() === e.lesson?.toString() &&
          l.chapter.toString() === chapter._id.toString(),
      ),
    ),
  }));

  return chaptersWithLessons;
}

async function capNhatChuong(chuongId, teacherId, data) {
  const chuong = await Chapter.findById(chuongId).populate("course");
  if (!chuong) {
    const err = new Error("Không tìm thấy chương");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: chuong.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền sửa chương này");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể sửa chương của khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined) chuong[key] = data[key];
  });
  await chuong.save();

  return chuong;
}

async function xoaChuong(chuongId, teacherId) {
  const chuong = await Chapter.findById(chuongId).populate("course");
  if (!chuong) {
    const err = new Error("Không tìm thấy chương");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: chuong.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền xóa chương này");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể xóa chương của khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  await Exercise.deleteMany({
    lesson: { $in: await Lesson.find({ chapter: chuongId }).distinct("_id") },
  });
  await Lesson.deleteMany({ chapter: chuongId });
  await Chapter.deleteOne({ _id: chuongId });

  return { message: "Xóa chương thành công" };
}

async function themBaiHoc(chuongId, teacherId, data) {
  const chuong = await Chapter.findById(chuongId).populate("course");
  if (!chuong) {
    const err = new Error("Không tìm thấy chương");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: chuong.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền thêm bài học");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể thêm bài học vào khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  const maxOrder = await Lesson.findOne({ chapter: chuongId })
    .sort({ order: -1 })
    .select("order");
  const order =
    data.order !== undefined ? data.order : (maxOrder?.order ?? -1) + 1;

  const baiHoc = await Lesson.create({
    ...data,
    chapter: chuongId,
    course: chuong.course._id,
    order,
  });

  await Course.findByIdAndUpdate(chuong.course._id, {
    $inc: { totalLessons: 1, totalDuration: data.videoDuration || 0 },
  });

  return baiHoc;
}

async function layDanhSachBaiHoc(chuongId, teacherId) {
  const chuong = await Chapter.findById(chuongId).populate("course");
  if (!chuong) {
    const err = new Error("Không tìm thấy chương");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: chuong.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền xem");
    err.statusCode = 403;
    throw err;
  }

  return Lesson.find({ chapter: chuongId }).sort({ order: 1 }).lean();
}

async function capNhatBaiHoc(baiHocId, teacherId, data) {
  const baiHoc = await Lesson.findById(baiHocId).populate({
    path: "chapter",
    populate: { path: "course" },
  });
  if (!baiHoc) {
    const err = new Error("Không tìm thấy bài học");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiHoc.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền sửa bài học này");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể sửa bài học của khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  if (
    data.videoDuration !== undefined &&
    data.videoDuration !== baiHoc.videoDuration
  ) {
    const durationDiff = data.videoDuration - baiHoc.videoDuration;
    await Course.findByIdAndUpdate(khoaHoc._id, {
      $inc: { totalDuration: durationDiff },
    });
  }

  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined) baiHoc[key] = data[key];
  });
  await baiHoc.save();

  return baiHoc;
}

async function xoaBaiHoc(baiHocId, teacherId) {
  const baiHoc = await Lesson.findById(baiHocId).populate({
    path: "chapter",
    populate: { path: "course" },
  });
  if (!baiHoc) {
    const err = new Error("Không tìm thấy bài học");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiHoc.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền xóa bài học này");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể xóa bài học của khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  await Exercise.deleteMany({ lesson: baiHocId });
  await Lesson.deleteOne({ _id: baiHocId });
  await Course.findByIdAndUpdate(khoaHoc._id, {
    $inc: { totalLessons: -1, totalDuration: -baiHoc.videoDuration },
  });

  return { message: "Xóa bài học thành công" };
}

async function themBaiTap(baiHocId, teacherId, data) {
  const baiHoc = await Lesson.findById(baiHocId).populate({
    path: "chapter",
    populate: { path: "course" },
  });
  if (!baiHoc) {
    const err = new Error("Không tìm thấy bài học");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiHoc.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền thêm bài tập");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể thêm bài tập vào khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  const baiTap = await Exercise.create({
    ...data,
    lesson: baiHocId,
    course: baiHoc.chapter.course._id,
  });

  return baiTap;
}

async function layDanhSachBaiTap(baiHocId, teacherId) {
  const baiHoc = await Lesson.findById(baiHocId).populate({
    path: "chapter",
    populate: { path: "course" },
  });
  if (!baiHoc) {
    const err = new Error("Không tìm thấy bài học");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiHoc.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền xem");
    err.statusCode = 403;
    throw err;
  }

  return Exercise.find({ lesson: baiHocId }).lean();
}

async function layBaiTapTheoId(baiTapId, teacherId) {
  const baiTap = await Exercise.findById(baiTapId).populate({
    path: "lesson",
    populate: { path: "chapter", populate: { path: "course" } },
  });
  if (!baiTap) {
    const err = new Error("Không tìm thấy bài tập");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiTap.lesson.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền xem bài tập này");
    err.statusCode = 403;
    throw err;
  }

  return baiTap;
}

async function capNhatBaiTap(baiTapId, teacherId, data) {
  const baiTap = await Exercise.findById(baiTapId).populate({
    path: "lesson",
    populate: { path: "chapter", populate: { path: "course" } },
  });
  if (!baiTap) {
    const err = new Error("Không tìm thấy bài tập");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiTap.lesson.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền sửa bài tập này");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể sửa bài tập của khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  Object.keys(data).forEach((key) => {
    if (data[key] !== undefined) baiTap[key] = data[key];
  });
  await baiTap.save();

  return baiTap;
}

async function xoaBaiTap(baiTapId, teacherId) {
  const baiTap = await Exercise.findById(baiTapId).populate({
    path: "lesson",
    populate: { path: "chapter", populate: { path: "course" } },
  });
  if (!baiTap) {
    const err = new Error("Không tìm thấy bài tập");
    err.statusCode = 404;
    throw err;
  }

  const khoaHoc = await Course.findOne({
    _id: baiTap.lesson.chapter.course._id,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Bạn không có quyền xóa bài tập này");
    err.statusCode = 403;
    throw err;
  }

  if (khoaHoc.status === "published") {
    const err = new Error("Không thể xóa bài tập của khóa học đã xuất bản");
    err.statusCode = 400;
    throw err;
  }

  await Exercise.deleteOne({ _id: baiTapId });
  return { message: "Xóa bài tập thành công" };
}

async function layHocVienKhoaHoc(khoaHocId, teacherId) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học hoặc bạn không có quyền");
    err.statusCode = 404;
    throw err;
  }

  const enrollments = await Enrollment.find({ course: khoaHocId })
    .populate("student", "name email avatar isActive")
    .sort({ enrolledAt: -1 })
    .lean();

  return enrollments;
}

async function camHocVien(khoaHocId, hocVienId, teacherId) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học");
    err.statusCode = 404;
    throw err;
  }

  const enrollment = await Enrollment.findOne({
    course: khoaHocId,
    student: hocVienId,
  });
  if (!enrollment) {
    const err = new Error("Không tìm thấy enrollment");
    err.statusCode = 404;
    throw err;
  }

  enrollment.isActive = false;
  await enrollment.save();
  await Course.findByIdAndUpdate(khoaHocId, { $inc: { totalStudents: -1 } });

  return enrollment;
}

async function moiHocVienMienPhi(khoaHocId, hocVienId, teacherId) {
  const khoaHoc = await Course.findOne({
    _id: khoaHocId,
    instructor: teacherId,
  });
  if (!khoaHoc) {
    const err = new Error("Không tìm thấy khóa học");
    err.statusCode = 404;
    throw err;
  }

  if (!khoaHoc.isFree) {
    const err = new Error("Chỉ khóa học miễn phí mới cho phép mời học viên");
    err.statusCode = 400;
    throw err;
  }

  const existing = await Enrollment.findOne({
    course: khoaHocId,
    student: hocVienId,
  });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
      await Course.findByIdAndUpdate(khoaHocId, { $inc: { totalStudents: 1 } });
    }
    return existing.populate("student", "name email avatar");
  }

  const enrollment = await Enrollment.create({
    student: hocVienId,
    course: khoaHocId,
    source: "teacher",
    progress: 0,
  });

  await Course.findByIdAndUpdate(khoaHocId, { $inc: { totalStudents: 1 } });

  return enrollment.populate("student", "name email avatar");
}

async function layDashboardGiaoVien(teacherId) {
  const courses = await Course.find({ instructor: teacherId }).lean();

  const totalCourses = courses.length;
  const totalLessons = courses.reduce(
    (sum, c) => sum + (c.totalLessons || 0),
    0,
  );
  const totalStudents = courses.reduce(
    (sum, c) => sum + (c.totalStudents || 0),
    0,
  );
  const publishedCourses = courses.filter(
    (c) => c.status === "published",
  ).length;
  const draftCourses = courses.filter((c) => c.status === "draft").length;
  const pendingCourses = courses.filter((c) => c.status === "pending").length;
  const rejectedCourses = courses.filter((c) => c.status === "rejected").length;

  const courseIds = courses.map((c) => c._id);
  const exercisesCount = await Exercise.countDocuments({
    course: { $in: courseIds },
  });

  const recentCourses = await Course.find({ instructor: teacherId })
    .sort({ updatedAt: -1 })
    .limit(5)
    .lean();

  return {
    totalCourses,
    totalLessons,
    totalStudents,
    totalExercises: exercisesCount,
    publishedCourses,
    draftCourses,
    pendingCourses,
    rejectedCourses,
    recentCourses,
  };
}

export {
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
  layDanhSachBaiTap,
  layBaiTapTheoId,
  capNhatBaiTap,
  xoaBaiTap,
  layHocVienKhoaHoc,
  camHocVien,
  moiHocVienMienPhi,
  layDashboardGiaoVien,
};
