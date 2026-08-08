import { Router, type IRouter } from "express";
import healthRouter from "./health";
import programsRouter from "./programs";
import categoriesRouter from "./categories";
import bookmarksRouter from "./bookmarks";
import reviewsRouter from "./reviews";
import recommendationsRouter from "./recommendations";
import statsRouter from "./stats";
import notificationsRouter from "./notifications";
import adminRouter from "./admin";
import submissionsRouter from "./submissions";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(programsRouter);
router.use(categoriesRouter);
router.use(bookmarksRouter);
router.use(reviewsRouter);
router.use(recommendationsRouter);
router.use(statsRouter);
router.use(notificationsRouter);
router.use(adminRouter);
router.use(submissionsRouter);
router.use(chatRouter);

export default router;
