import type { Challenge,Habit_steps,habit_completed_steps, Objective, Habit, Task, Achievement, CustomArea ,Step ,Quadrant } from "./types"
import { neon } from "@neondatabase/serverless";
import "dotenv/config";

const sql = neon(process.env.DATABASE_URL!);



export async function getChallenges(): Promise<Challenge[]> {
  const challenges = await sql `
    SELECT * FROM challenges ORDER BY id;
  ` as Challenge[];   
  const steps  = await sql `
    SELECT * FROM challenge_steps;
  ` as Step[]
  
  return challenges.map((c) => ({
    ...c,
    steps: steps.filter((s) => s.challenge_id === c.id),
  }));

}

export async function getChallenge(id: string): Promise<Challenge | undefined> {
  const [challenge] = await sql`
    SELECT * FROM challenges WHERE id = ${id};
  ` as Challenge[];

  if (!challenge) return undefined;

  const steps = await sql`
    SELECT * FROM challenge_steps WHERE challenge_id = ${id};
  ` as Step[]

  return { ...challenge, steps };
}

export async function createChallenge(challenge: Challenge): Promise<Challenge> {
  const { id, titulo, nivel, descricao, conquista, data, recompensa, area, completed } = challenge;

  await sql`
    INSERT INTO challenges (id, titulo, nivel, descricao, conquista, data, recompensa, area, completed)
    VALUES (${id}, ${titulo}, ${nivel}, ${descricao}, ${conquista}, ${data}, ${recompensa}, ${area}, ${completed});
  `;

  for (const step of challenge.steps) {
    await sql`
      INSERT INTO challenge_steps (id, challenge_id, title, description)
      VALUES (${step.id}, ${id}, ${step.title}, ${step.description});
    `;
  }

  return challenge;
}

export async function updateChallenge(id: string, updates: Partial<Challenge>): Promise<Challenge | null> {
  const existing = await getChallenge(id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };

  await sql`
    UPDATE challenges SET
      titulo = ${updated.titulo},
      nivel = ${updated.nivel},
      descricao = ${updated.descricao},
      conquista = ${updated.conquista},
      data = ${updated.data},
      recompensa = ${updated.recompensa},
      area = ${updated.area},
      completed = ${updated.completed}
    WHERE id = ${id};
  `;

  return updated;
}

export async function deleteChallenge(id: string): Promise<void> {
  await sql`DELETE FROM challenge_steps WHERE challenge_id = ${id};`;
  await sql`DELETE FROM challenges WHERE id = ${id};`;
}


export async function getObjectives(): Promise<Objective[]> {
  const objectives = await sql`SELECT * FROM objectives;` as Objective[];
  const benefits = await sql`SELECT * FROM objective_benefits;` ;
  const areas = await sql`SELECT * FROM objective_areas;`;
  const rewards = await sql`SELECT * FROM objective_rewards_per_area;`;
  const quadrants = await sql`SELECT * FROM objective_quadrants;` as Quadrant[];
  const steps = await sql`SELECT * FROM objective_quadrant_steps;` as Step[];

  return objectives.map((o) => ({
    ...o,
    beneficios: benefits.filter((b) => b.objective_id === o.id).map((b) => b.beneficio),
    areas: areas.filter((a) => a.objective_id === o.id).map((a) => a.area),
    recompensasPorArea: rewards
      .filter((r) => r.objective_id === o.id)
      .reduce((acc, r) => ({ ...acc, [r.area]: r.recompensa }), {}),
    quadrantes: quadrants
      .filter((q) => q.objective_id === o.id)
      .map((q) => ({
        ...q,
        steps: steps.filter((s) => s.quadrant_id === q.id),
      })),
  }));
}

export async function getObjective(id: string): Promise<Objective | undefined> {
  const list = await getObjectives();
  return list.find((o) => o.id === id);
}

export async function createObjective(obj: Objective): Promise<Objective> {
  await sql`
    INSERT INTO objectives (id, titulo, descricao, porQue, data, completed)
    VALUES (${obj.id}, ${obj.titulo}, ${obj.descricao}, ${obj.porQue}, ${obj.data}, ${obj.completed});
  `;

  for (const b of obj.beneficios)
    await sql`INSERT INTO objective_benefits (objective_id, beneficio) VALUES (${obj.id}, ${b});`;

  for (const a of obj.areas)
    await sql`INSERT INTO objective_areas (objective_id, area) VALUES (${obj.id}, ${a});`;

  for (const [area, reward] of Object.entries(obj.recompensasPorArea))
    await sql`
      INSERT INTO objective_rewards_per_area (objective_id, area, recompensa)
      VALUES (${obj.id}, ${area}, ${reward});
    `;

  for (const q of obj.quadrantes) {
    await sql`
      INSERT INTO objective_quadrants (id, objective_id, titulo, descricao, completed)
      VALUES (${q.id}, ${obj.id}, ${q.titulo}, ${q.descricao}, ${q.completed});
    `;

    for (const step of q.steps) {
      await sql`
        INSERT INTO objective_quadrant_steps (id, quadrant_id, objective_id, title, description, completed)
        VALUES (${step.id}, ${q.id}, ${obj.id}, ${step.title}, ${step.description}, ${step.completed});
      `;
    }
  }

  return obj;
}

export async function updateObjective(id: string, updates: Partial<Objective>): Promise<Objective | null> {
  const existing = await getObjective(id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };

  await sql`
    UPDATE objectives SET
      titulo = ${updated.titulo},
      descricao = ${updated.descricao},
      porQue = ${updated.porque},
      data = ${updated.data},
      completed = ${updated.completed}
    WHERE id = ${id};
  `;
  return updated;
}

export async function getHabits(): Promise<Habit[]> {
  const habits  = await sql`SELECT * FROM habits;` as Habit[];
  const steps = await sql`SELECT * FROM habit_steps;` as Habit_steps[];
  const completed = await sql`SELECT * FROM habit_completed_steps;` as habit_completed_steps[];
  
  return habits.map((h) => ({    
    ...h,
    steps: steps.filter((s) => s.habit_id === h.id),
    completedSteps: completed.filter((c) => c.habit_id === h.id).map((c) => c.step_id),
  }));  
}

export async function getHabit(id: string): Promise<Habit | undefined> {
  const list = await getHabits();
  return list.find((h) => h.id === id);
}

export async function createHabit(habit: Habit): Promise<Habit> {
  await sql`
    INSERT INTO habits (id, titulo, descricao, area, minimumStreak, recompensa, completed, streak)
    VALUES (${habit.id}, ${habit.titulo}, ${habit.descricao}, ${habit.area}, ${habit.minimumStreak},
            ${habit.recompensa}, ${habit.completed}, ${habit.streak});
  `;

  for (const step of habit.steps)
    await sql`
      INSERT INTO habit_steps (id, habit_id, title, description)
      VALUES (${step.id}, ${habit.id}, ${step.title}, ${step.description});
    `;

  return habit;
}

export async function updateHabit(id: string, updates: Partial<Habit>): Promise<Habit | null> {
  const existing = await getHabit(id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };

  await sql`
    UPDATE habits SET
      titulo = ${updated.titulo},
      descricao = ${updated.descricao},
      area = ${updated.area},
      minimumStreak = ${updated.minimumStreak},
      recompensa = ${updated.recompensa},
      completed = ${updated.completed},
      streak = ${updated.streak}
    WHERE id = ${id};
  `;

  return updated;
}

export async function getTasks(): Promise<Task[]> {
  const c =await sql`SELECT * FROM tasks;` as Task[];
  return c
}

export async function getTask(id: string): Promise<Task | undefined> {
  const [row] = await sql`SELECT * FROM tasks WHERE id = ${id};`;
  
  return row;
}

export async function createTask(task: Task): Promise<Task> {
  await sql`
    INSERT INTO tasks (id, titulo, descricao, area, recompensa, dueDate, completed)
    VALUES (${task.id}, ${task.titulo}, ${task.descricao}, ${task.area}, ${task.recompensa}, ${task.dueDate}, ${task.completed});
  `;
  return task;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
  const existing = await getTask(id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };

  await sql`
    UPDATE tasks SET
      titulo = ${updated.titulo},
      descricao = ${updated.descricao},
      area = ${updated.area},
      recompensa = ${updated.recompensa},
      dueDate = ${updated.dueDate},
      completed = ${updated.completed}
    WHERE id = ${id};
  `;

  return updated;
}



export async function getAchievements(): Promise<Achievement[]> {
  return await sql`SELECT * FROM achievements ORDER BY unlockedAt DESC`;
}

export async function createAchievement(a: Achievement): Promise<Achievement> {
  await sql`
    INSERT INTO achievements (id, titulo, descricao, icon, points, unlockedAt, area)
    VALUES (${a.id}, ${a.titulo}, ${a.descricao}, ${a.icon}, ${a.points}, ${a.unlockedAt}, ${a.area});
  `;
  return a;
}



export async function getCustomAreas(): Promise<CustomArea[]> {
  return await sql`SELECT * FROM custom_areas;`;
}

export async function createCustomArea(area: CustomArea): Promise<CustomArea> {
  const [row] = await sql`
    INSERT INTO custom_areas (nome) VALUES (${area.nome}) RETURNING *;
  `;
  return row;
}

export async function updateCustomArea(id: string, updates: Partial<CustomArea>): Promise<CustomArea | null> {
  const [existing] = await sql`
    SELECT * FROM custom_areas WHERE id = ${id};
  `;

  if (!existing) return null;

  const nome = updates.nome ?? existing.nome;

  const [updated] = await sql`
    UPDATE custom_areas SET nome = ${nome}
    WHERE id = ${id}
    RETURNING *;
  `;

  return updated;
}


export async function getTotalXP(): Promise<number> {
  const [{ sum: challengeXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM challenges WHERE completed = TRUE;
  `;

  const [{ sum: taskXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM tasks WHERE completed = TRUE;
  `;

  const [{ sum: habitXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM habits WHERE completed = TRUE;
  `;

  const [{ sum: objectiveXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM (
      SELECT r.recompensa
      FROM objectives o
      JOIN objective_rewards_per_area r ON r.objective_id = o.id
      WHERE o.completed = TRUE
    ) x;
  `;

  return challengeXP + taskXP + habitXP + objectiveXP;
}

export async function getXPByArea(area: string): Promise<number> {
  const [{ sum: challengeXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM challenges WHERE area = ${area} AND completed = TRUE;
  `;

  const [{ sum: taskXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM tasks WHERE area = ${area} AND completed = TRUE;
  `;

  const [{ sum: habitXP }] = await sql`
    SELECT COALESCE(SUM(recompensa),0) AS sum
    FROM habits WHERE area = ${area} AND completed = TRUE;
  `;

  const [{ sum: objectiveXP }] = await sql`
    SELECT COALESCE(SUM(r.recompensa),0) AS sum
    FROM objectives o
    JOIN objective_rewards_per_area r ON r.objective_id = o.id
    JOIN objective_areas a ON a.objective_id = o.id
    WHERE o.completed = TRUE AND a.area = ${area};
  `;

  return challengeXP + taskXP + habitXP + objectiveXP;
}
