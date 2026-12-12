import { CUE_BALL, createBall, type Ball } from '../ball';
import { BALL_RADIUS, TABLE_LENGTH, TABLE_WIDTH } from '../constants';
import { contactSlip } from '../motion';
import { simulateUntilRest, stepSimulation, type PhysicsEvent } from '../simulation';
import { strikeCueBall, type TipOffset } from '../strike';
import { length, vec, type Vec2 } from '../vector';

const CENTER = vec(TABLE_LENGTH / 2, TABLE_WIDTH / 2);
const NO_SPIN: TipOffset = { side: 0, vertical: 0 };

function shoot(balls: Ball[], direction: Vec2, power: number, tipOffset = NO_SPIN) {
  strikeCueBall(balls[0], { direction, power, tipOffset });
  return simulateUntilRest(balls);
}

const kineticEnergy = (balls: Ball[]) =>
  balls.reduce((sum, ball) => sum + length(ball.velocity) ** 2, 0);

const hitsOf = (events: PhysicsEvent[], type: PhysicsEvent['type']) =>
  events.filter((event) => event.type === type);

describe('motion on the cloth', () => {
  it('slides first, then rolls, then stops', () => {
    const cueBall = createBall(CUE_BALL, vec(0.3, CENTER.y));
    strikeCueBall(cueBall, { direction: vec(1, 0), power: 0.2, tipOffset: NO_SPIN });
    expect(length(contactSlip(cueBall))).toBeGreaterThan(0.5);

    for (let i = 0; i < 60; i++) stepSimulation([cueBall]);
    expect(length(contactSlip(cueBall))).toBeLessThan(0.01);
    expect(cueBall.velocity.x).toBeGreaterThan(0);

    simulateUntilRest([cueBall]);
    expect(cueBall.velocity).toEqual(vec(0, 0));
    expect(cueBall.position.x).toBeGreaterThan(1);
  });

  it('keeps 5/7 of the speed when sliding turns into rolling', () => {
    const cueBall = createBall(CUE_BALL, vec(0.3, CENTER.y));
    strikeCueBall(cueBall, { direction: vec(1, 0), power: 0.3, tipOffset: NO_SPIN });
    const startSpeed = cueBall.velocity.x;

    for (let i = 0; i < 120 && length(contactSlip(cueBall)) > 0.01; i++) {
      stepSimulation([cueBall]);
    }
    expect(cueBall.velocity.x / startSpeed).toBeCloseTo(5 / 7, 1);
  });
});

describe('ball to ball collisions', () => {
  const straightShot = (vertical: number) => {
    const cueBall = createBall(CUE_BALL, vec(CENTER.x - 0.3, CENTER.y));
    const objectBall = createBall(1, vec(CENTER.x, CENTER.y));
    const balls = [cueBall, objectBall];
    strikeCueBall(cueBall, { direction: vec(1, 0), power: 0.5, tipOffset: { side: 0, vertical } });

    const events: PhysicsEvent[] = [];
    while (!events.some(({ type }) => type === 'ballHit')) events.push(...stepSimulation(balls));
    const objectSpeed = objectBall.velocity.x;
    objectBall.pocketed = true;
    simulateUntilRest(balls);

    return { cueBall, objectSpeed, events };
  };

  it('stops the cue ball on a stun shot and sends the object ball forward', () => {
    const { cueBall, objectSpeed, events } = straightShot(0);

    expect(hitsOf(events, 'ballHit')[0]).toMatchObject({ first: CUE_BALL, second: 1 });
    expect(Math.abs(cueBall.position.x - (CENTER.x - 2 * BALL_RADIUS))).toBeLessThan(0.15);
    expect(objectSpeed).toBeGreaterThan(3);
  });

  it('follows through with top spin', () => {
    expect(straightShot(1).cueBall.position.x).toBeGreaterThan(CENTER.x + 0.1);
  });

  it('comes back with draw', () => {
    expect(straightShot(-1).cueBall.position.x).toBeLessThan(CENTER.x - 0.2);
  });

  it('splits at 90 degrees on a cut shot without spin', () => {
    const balls = [
      createBall(CUE_BALL, vec(CENTER.x - 0.4, CENTER.y)),
      createBall(1, vec(CENTER.x, CENTER.y + BALL_RADIUS)),
    ];
    strikeCueBall(balls[0], { direction: vec(1, 0), power: 0.6, tipOffset: NO_SPIN });

    let collided = false;
    for (let i = 0; i < 600 && !collided; i++) {
      collided = hitsOf(stepSimulation(balls), 'ballHit').length > 0;
    }
    const angle =
      (Math.acos(
        (balls[0].velocity.x * balls[1].velocity.x + balls[0].velocity.y * balls[1].velocity.y) /
          (length(balls[0].velocity) * length(balls[1].velocity)),
      ) *
        180) /
      Math.PI;
    expect(angle).toBeCloseTo(90, -1);
  });

  it('never creates energy in a collision', () => {
    const balls = [
      createBall(CUE_BALL, vec(CENTER.x - 0.2, CENTER.y)),
      createBall(1, vec(CENTER.x, CENTER.y + 0.02)),
    ];
    strikeCueBall(balls[0], { direction: vec(1, 0), power: 0.8, tipOffset: NO_SPIN });

    let previous = kineticEnergy(balls);
    for (let i = 0; i < 240; i++) {
      stepSimulation(balls);
      const current = kineticEnergy(balls);
      expect(current).toBeLessThanOrEqual(previous + 1e-9);
      previous = current;
    }
  });
});

describe('cushions', () => {
  const intoTopCushion = (side: number) => {
    const balls = [createBall(CUE_BALL, vec(CENTER.x - 0.4, 0.4))];
    strikeCueBall(balls[0], {
      direction: vec(0, -1),
      power: 0.4,
      tipOffset: { side, vertical: 0 },
    });

    let speedBefore = 0;
    for (let i = 0; i < 600; i++) {
      speedBefore = length(balls[0].velocity);
      if (hitsOf(stepSimulation(balls), 'cushionHit').length > 0) break;
    }
    return { ball: balls[0], speedBefore };
  };

  it('bounces back losing speed', () => {
    const { ball, speedBefore } = intoTopCushion(0);

    expect(ball.velocity.y).toBeGreaterThan(0);
    expect(Math.abs(ball.velocity.x)).toBeLessThan(1e-9);
    expect(length(ball.velocity)).toBeLessThan(speedBefore);
  });

  it('turns the rebound with side spin', () => {
    expect(intoTopCushion(1).ball.velocity.x).toBeGreaterThan(0.05);
    expect(intoTopCushion(-1).ball.velocity.x).toBeLessThan(-0.05);
  });

  it('keeps every ball on the table after a hard shot', () => {
    const balls = [
      createBall(CUE_BALL, vec(0.5, 0.3)),
      createBall(1, vec(1.4, 0.7)),
      createBall(2, vec(2, 1)),
    ];
    shoot(balls, vec(1, 0.37), 1);

    for (const ball of balls.filter(({ pocketed }) => !pocketed)) {
      expect(ball.position.x).toBeGreaterThanOrEqual(BALL_RADIUS - 1e-6);
      expect(ball.position.x).toBeLessThanOrEqual(TABLE_LENGTH - BALL_RADIUS + 1e-6);
      expect(ball.position.y).toBeGreaterThanOrEqual(BALL_RADIUS - 1e-6);
      expect(ball.position.y).toBeLessThanOrEqual(TABLE_WIDTH - BALL_RADIUS + 1e-6);
    }
  });
});

describe('pockets', () => {
  it('pockets a ball sent into the corner', () => {
    const balls = [createBall(CUE_BALL, vec(0.5, 0.5)), createBall(3, vec(0.3, 0.3))];
    const events = shoot(balls, vec(-1, -1), 0.4);

    expect(hitsOf(events, 'pocketed')).toEqual([{ type: 'pocketed', ball: 3, pocket: 0 }]);
    expect(balls[1].pocketed).toBe(true);
  });

  it('pockets a ball sent into the side pocket', () => {
    const balls = [createBall(CUE_BALL, vec(CENTER.x, 0.6))];
    const events = shoot(balls, vec(0, -1), 0.3);

    expect(hitsOf(events, 'pocketed')).toEqual([{ type: 'pocketed', ball: CUE_BALL, pocket: 1 }]);
  });

  it('does not pocket a ball rolling along the rail past the side pocket', () => {
    const balls = [createBall(CUE_BALL, vec(0.4, BALL_RADIUS + 0.001))];
    const events = shoot(balls, vec(1, 0), 0.5);

    expect(
      events.some(
        ({ type, ...rest }) => type === 'pocketed' && 'pocket' in rest && rest.pocket === 1,
      ),
    ).toBe(false);
  });
});

it('gives the same result for the same shot', () => {
  const run = () => {
    const balls = [
      createBall(CUE_BALL, vec(0.6, 0.6)),
      createBall(5, vec(1.5, 0.62)),
      createBall(9, vec(1.6, 0.5)),
    ];
    shoot(balls, vec(1, 0.01), 0.9, { side: 0.3, vertical: -0.5 });
    return balls.map(({ position }) => position);
  };
  expect(run()).toEqual(run());
});
