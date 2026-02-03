import { createTRPCRouter } from './server';
import { productsRouter } from './routers/products';
import { categoriesRouter } from './routers/categories';
import { cartRouter } from './routers/cart';
import { ordersRouter } from './routers/orders';
import { builderRouter } from './routers/builder';
import { userRouter } from './routers/user';

export const appRouter = createTRPCRouter({
  products: productsRouter,
  categories: categoriesRouter,
  cart: cartRouter,
  orders: ordersRouter,
  builder: builderRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
