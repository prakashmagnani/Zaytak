import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import meRouter from "./me";
import vehiclesRouter from "./vehicles";
import oilsRouter from "./oils";
import providersRouter from "./providers";
import bookingsRouter from "./bookings";
import providerAuthRouter from "./provider-auth";
import providerBookingsRouter from "./provider-bookings";
import settingsRouter from "./settings";
import vehicleMastersRouter from "./vehicle-masters";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(meRouter);
router.use(vehiclesRouter);
router.use(vehicleMastersRouter);
router.use(oilsRouter);
router.use(providersRouter);
router.use(bookingsRouter);
router.use(providerAuthRouter);
router.use(providerBookingsRouter);
router.use(settingsRouter);

export default router;
