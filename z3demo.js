import { init } from 'z3-solver';

const { Context } = await init();
const { Solver, Int, And, Or, Distinct } = new Context("main");

const solver = new Solver();

const x = Int.const('x');
solver.add(And(x.le(10), x.ge(9)));

if (await solver.check() === "sat") {

    let model = solver.model();
    let xVal = parseInt(model.eval(x).toString());
    console.log(`sat. A valid value for x is: ${xVal}`);

} else {

    console.log("unsat. Could not find a valid value for x.");

}
