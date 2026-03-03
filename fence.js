import { init } from 'z3-solver';

const { Context } = await init();
const { Solver, Int, And, Or, Not } = new Context("main");

const LEFT_X = 5;
const RIGHT_X = 10;
const TOP_Y = 15;
const BOTTOM_Y = 25;

const solver = new Solver();

function printXY(label, model, x, y) {
  const xVal = parseInt(model.eval(x).toString());
  const yVal = parseInt(model.eval(y).toString());
  console.log(`${label}: x=${xVal}, y=${yVal}`);
}

{
  const x = Int.const('x');
  const y = Int.const('y');

  const inside = And(
    x.gt(LEFT_X),
    x.lt(RIGHT_X),
    y.gt(TOP_Y),
    y.lt(BOTTOM_Y),
  );

  solver.add(inside);

  if (await solver.check() !== "sat") {
    throw new Error("Expected inside-fence constraints to be sat");
  }
  printXY("Inside fence", solver.model(), x, y);
}

solver.reset();
{
  const x = Int.const('x');
  const y = Int.const('y');

  const withinBounds = And(
    x.ge(LEFT_X),
    x.le(RIGHT_X),
    y.ge(TOP_Y),
    y.le(BOTTOM_Y),
  );

  const inside = And(
    x.gt(LEFT_X),
    x.lt(RIGHT_X),
    y.gt(TOP_Y),
    y.lt(BOTTOM_Y),
  );

  const onTop = And(y.eq(TOP_Y), x.ge(LEFT_X), x.le(RIGHT_X));
  const onLeft = And(x.eq(LEFT_X), y.ge(TOP_Y), y.le(BOTTOM_Y));
  const onFenceTopOrLeft = And(withinBounds, Or(onTop, onLeft), Not(inside));

  solver.add(onFenceTopOrLeft);

  if (await solver.check() !== "sat") {
    throw new Error("Expected on-fence constraints to be sat");
  }
  printXY("On fence (top or left)", solver.model(), x, y);
}

solver.reset();
{
  const x = Int.const('x');
  const y = Int.const('y');

  const insideOrOnFence = And(
    x.ge(LEFT_X),
    x.le(RIGHT_X),
    y.ge(TOP_Y),
    y.le(BOTTOM_Y),
  );

  const outside = Not(insideOrOnFence);
  const onFence = Or(
    And(y.eq(TOP_Y), x.ge(LEFT_X), x.le(RIGHT_X)),
    And(y.eq(BOTTOM_Y), x.ge(LEFT_X), x.le(RIGHT_X)),
    And(x.eq(LEFT_X), y.ge(TOP_Y), y.le(BOTTOM_Y)),
    And(x.eq(RIGHT_X), y.ge(TOP_Y), y.le(BOTTOM_Y)),
  );

  solver.add(
    outside,
    Not(onFence),
    x.ge(8),
    y.ge(20),
  );

  if (await solver.check() !== "sat") {
    throw new Error("Expected outside-fence constraints to be sat");
  }
  printXY("Outside fence (x>=8,y>=20)", solver.model(), x, y);
}
