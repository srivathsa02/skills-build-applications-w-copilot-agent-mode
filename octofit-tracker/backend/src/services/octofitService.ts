import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('A valid activity is required'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || !mongoose.isValidObjectId(userId)
    || !mongoose.isValidObjectId(teamId)
  ) {
    throw Object.assign(new Error('A valid userId and teamId are required'), { status: 400 });
  }

  if (typeof type !== 'string' || type.trim().length === 0) {
    throw Object.assign(new Error('A valid activity type is required'), { status: 400 });
  }

  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw Object.assign(new Error('Minutes must be a positive number'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toJSON();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = _input as { name?: unknown; mascot?: unknown; members?: unknown };
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('A valid team is required'), { status: 400 });
  }

  if (typeof input.name !== 'string' || input.name.trim().length === 0) {
    throw Object.assign(new Error('A team name is required'), { status: 400 });
  }
  if (typeof input.mascot !== 'string' || input.mascot.trim().length === 0) {
    throw Object.assign(new Error('A team mascot is required'), { status: 400 });
  }

  const members = input.members === undefined ? [] : input.members;
  if (!Array.isArray(members)) {
    throw Object.assign(new Error('Team members must be an array'), { status: 400 });
  }

  const validMemberIds = members.filter(
    (memberId): memberId is string => typeof memberId === 'string' && mongoose.isValidObjectId(memberId),
  );
  if (validMemberIds.length !== members.length) {
    throw Object.assign(new Error('Team members must contain valid user IDs'), { status: 400 });
  }
  const memberIds = [...new Set(validMemberIds)];

  if (memberIds.length > 0) {
    const memberCount = await User.countDocuments({ _id: { $in: memberIds } });
    if (memberCount !== memberIds.length) {
      throw Object.assign(new Error('One or more team members were not found'), { status: 404 });
    }
  }

  const team = await Team.create({
    name: input.name.trim(),
    mascot: input.mascot.trim(),
    members: memberIds,
  });
  return team.toJSON();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);

  totals.sort((left, right) => right.totalPoints - left.totalPoints);

  const teamIds = totals.map((entry) => entry._id);
  const teams = await Team.find({ _id: { $in: teamIds } }).lean();
  const teamsById = new Map(teams.map((team) => [team._id.toString(), team]));

  const rankedTeams = totals.flatMap((entry) => {
    const team = teamsById.get(entry._id.toString());
    if (!team) return [];
    return [{
      teamName: team.name,
      totalPoints: entry.totalPoints,
    }];
  });

  return rankedTeams.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .lean();

  let focus = user.fitnessGoal;
  let evidence = `your ${user.fitnessGoal} fitness goal`;
  if (recentActivity?.type === 'run' || recentActivity?.type === 'cycle') {
    focus = 'endurance';
    evidence = `your recent ${recentActivity.type} activity`;
  } else if (recentActivity?.type === 'strength') {
    focus = 'strength';
    evidence = 'your recent strength activity';
  }

  const workout = await Workout.findOne({ focus }).lean();
  if (!workout) return [];

  return [{
    ...workout,
    reason: `Based on ${evidence}, this ${focus} workout is a good fit.`,
  }];
}

export { User };
