"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { courseApi, enrollmentApi } from "@/lib/studentApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { Lock, Play, FileText, ArrowLeft, CheckCircle } from "lucide-react";
import type { Course, Lesson } from "@/types";

function lessonTypeLabel(lesson: Lesson) {
  if (lesson.type === "video") return "Video";
  if (lesson.type === "pdf") return "Tài liệu";
  return "Bài học";
}

export default function LearnCoursePage() {
  const toast = useToast();
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [isLoading, setIsLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<{ progress: number; completedLessons: string[] } | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const courseRes = await courseApi.getCourseBySlug(slug);
        const c = courseRes.data.course;

        const progressRes = await enrollmentApi.getProgress(c._id);
        const p = progressRes.data.progress;

        if (cancelled) return;

        setCourse(c);
        setProgress({
          progress: p.progress ?? 0,
          completedLessons: (p.completedLessons as unknown as string[]) ?? [],
        });

        const firstLesson = c.chapters?.[0]?.lessons?.[0];
        setActiveLessonId(firstLesson?._id ?? null);
      } catch {
        if (!cancelled) {
          setCourse(null);
          setProgress(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const activeLesson = useMemo(() => {
    if (!course || !activeLessonId) return null;
    for (const ch of course.chapters ?? []) {
      for (const l of ch.lessons ?? []) {
        if (l._id === activeLessonId) return l;
      }
    }
    return null;
  }, [course, activeLessonId]);

  const isLessonCompleted = (lessonId: string) => {
    return Boolean(progress?.completedLessons?.includes(lessonId));
  };

  const canAccessLesson = (lesson: Lesson) => {
    if (!lesson) return false;
    if (lesson.isFree) return true;
    return Boolean(progress);
  };

  const handleMarkComplete = async () => {
    if (!course || !activeLesson) return;
    if (isLessonCompleted(activeLesson._id)) return;

    try {
      const res = await enrollmentApi.markLessonComplete(course._id, activeLesson._id);
      const next = res.data.progress;
      setProgress((prev) => ({
        progress: next.progress.progress,
        completedLessons: next.progress.completedLessons,
      }));
      toast.success("Đã đánh dấu hoàn thành bài học");
    } catch {
      toast.error("Không thể cập nhật tiến độ. Vui lòng thử lại.");
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">Đang tải...</CardContent>
      </Card>
    );
  }

  if (!course || !progress) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bạn chưa mua khóa học này</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Bạn cần thanh toán/đăng ký để có thể truy cập nội dung khóa học.
          </p>
          <Button asChild leftIcon={<ArrowLeft className="h-4 w-4" />}>
            <Link href={`/courses/${slug}`}>Quay lại trang khóa học</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sidebar */}
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle className="line-clamp-2">{course.title}</CardTitle>
          <div className="mt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Tiến độ</span>
              <span className="font-medium text-foreground">{progress.progress}%</span>
            </div>
            <Progress value={progress.progress} className="mt-2 h-2" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {(course.chapters ?? []).map((ch) => (
            <div key={ch._id} className="rounded-lg border border-border">
              <div className="px-3 py-2 border-b border-border">
                <p className="font-medium text-foreground">{ch.title}</p>
              </div>
              <div className="p-2">
                {(ch.lessons ?? []).map((lesson) => {
                  const isActive = lesson._id === activeLessonId;
                  const completed = isLessonCompleted(lesson._id);
                  const canAccess = canAccessLesson(lesson);

                  return (
                    <button
                      key={lesson._id}
                      className={cn(
                        "w-full text-left rounded-lg px-3 py-2 transition-colors",
                        isActive ? "bg-primary-50 text-primary-700" : "hover:bg-surface"
                      )}
                      onClick={() => setActiveLessonId(lesson._id)}
                      disabled={!canAccess}
                    >
                      <div className="flex items-center gap-2">
                        {lesson.type === "video" ? (
                          <Play className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="flex-1 text-sm font-medium">
                          {lesson.title}
                        </span>
                        {completed ? (
                          <CheckCircle className="h-4 w-4 text-success" />
                        ) : !canAccess ? (
                          <Lock className="h-4 w-4 text-muted-foreground" />
                        ) : null}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary" size="sm">
                          {lessonTypeLabel(lesson)}
                        </Badge>
                        {!canAccess && <span>Khóa</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Content */}
      <Card className="lg:col-span-8">
        <CardHeader>
          <CardTitle>{activeLesson?.title ?? "Chọn bài học"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!activeLesson ? (
            <p className="text-muted-foreground">Vui lòng chọn một bài học ở danh sách bên trái.</p>
          ) : !canAccessLesson(activeLesson) ? (
            <div className="rounded-lg border border-border p-6 text-center">
              <Lock className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 font-medium text-foreground">Bài học này đang bị khóa</p>
              <p className="mt-1 text-sm text-muted-foreground">Bạn cần mua khóa học để truy cập.</p>
            </div>
          ) : activeLesson.type === "video" && activeLesson.videoUrl ? (
            <div className="overflow-hidden rounded-xl border border-border">
              <video src={activeLesson.videoUrl} controls className="w-full" />
            </div>
          ) : activeLesson.type === "pdf" && activeLesson.pdfUrl ? (
            <div className="overflow-hidden rounded-xl border border-border">
              <iframe src={activeLesson.pdfUrl} className="h-[70vh] w-full" />
            </div>
          ) : (
            <div className="rounded-xl border border-border p-4">
              <p className="whitespace-pre-wrap text-foreground">{activeLesson.content || "(Chưa có nội dung)"}</p>
            </div>
          )}

          {activeLesson && canAccessLesson(activeLesson) && (
            <Button
              onClick={handleMarkComplete}
              leftIcon={<CheckCircle className="h-4 w-4" />}
              disabled={isLessonCompleted(activeLesson._id)}
            >
              {isLessonCompleted(activeLesson._id) ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
