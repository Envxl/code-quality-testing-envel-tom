import type { Request, Response } from 'express';
import type { RunResult } from 'sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import database_ from '../db/database';

interface DatabaseApi {
  getDb: () => import('sqlite3').Database;
}

interface RegistrationInput {
  firstname: string;
  lastname: string;
  password: string;
  username: string;
}
interface LoginInput {
  password: string;
  username: string;
}

const databaseApi: DatabaseApi = database_;

interface UserRow {
  id: number;
  firstname: string;
  lastname: string;
  username: string;
  password: string;
  created_at: string;
}

export const registerUser = (
  request: Request<Record<string, string>, unknown, RegistrationInput>,
  res: Response
): void => {
  const { firstname, lastname, password, username } = request.body;

  const hashedPassword = bcrypt.hashSync(password, 8);

  const database = databaseApi.getDb();

  database.run(
    `INSERT INTO users (username, password, firstname, lastname) VALUES (?, ?, ?, ?)`,
    [username, hashedPassword, firstname, lastname],
    function (this: RunResult, error: Error | null) {
      if (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creating user' });
        return;
      }

      const token = jwt.sign({ id: this.lastID }, 'your-super-secret-key-that-should-not-be-hardcoded', {
        expiresIn: 86_400
      });

      res.status(201).json({ auth: true, token });
    }
  );
};

export const loginUser = (request: Request<Record<string, string>, unknown, LoginInput>, res: Response): void => {
  const { password, username } = request.body;

  const database = databaseApi.getDb();

  database.get<UserRow>(`SELECT * FROM users WHERE username = ?`, [username], (error: Error | null, user?: UserRow) => {
    if (error) {
      res.status(500).json({ error: 'Error on the server.' });
      return;
    }
    if (!user) {
      res.status(404).json({ error: 'No user found.' });
      return;
    }

    const passwordIsValid = bcrypt.compareSync(password, user.password);
    if (!passwordIsValid) {
      res.status(401).json({ auth: false, token: null });
      return;
    }

    const token = jwt.sign({ id: user.id }, 'your-super-secret-key-that-should-not-be-hardcoded', {
      expiresIn: 86_400
    });

    res.status(200).json({
      auth: true,
      token,
      user: {
        firstname: user.firstname,
        id: user.id,
        lastname: user.lastname,
        username: user.username
      }
    });
  });
};

export const getAllUsers = (_request: Request, res: Response): void => {
  const database = databaseApi.getDb();

  database.all<UserRow>(
    `SELECT id, username, firstname, lastname, created_at FROM users`,
    [],
    (error: Error | null, users: UserRow[]) => {
      if (error) {
        console.error(error);
        res.status(500).json({ error: 'Error getting users' });
        return;
      }
      res.json(users);
    }
  );
};

export const findSimilarUsernames = (_request: Request, res: Response): void => {
  const database = databaseApi.getDb();

  database.all<Pick<UserRow, 'username'>>(
    'SELECT username FROM users',
    [],
    (error: Error | null, users: Array<Pick<UserRow, 'username'>>) => {
      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }

      const similar = [];

      for (let index = 0; index < users.length; index++) {
        for (let index_ = index + 1; index_ < users.length; index_++) {
          const firstUser = users[index];
          const secondUser = users[index_];
          if (!firstUser || !secondUser) continue;
          const username1 = firstUser.username.toLowerCase();
          const username2 = secondUser.username.toLowerCase();

          const matrix = [];
          for (let x = 0; x <= username1.length; x++) {
            matrix[x] = [x];
          }
          for (let y = 0; y <= username2.length; y++) {
            if (matrix[0]) matrix[0][y] = y;
          }

          for (let x = 1; x <= username1.length; x++) {
            if (!matrix[x]) matrix[x] = [];
            for (let y = 1; y <= username2.length; y++) {
              matrix[x]![y] =
                username1.charAt(x - 1) === username2.charAt(y - 1)
                  ? (matrix[x - 1]?.[y - 1] ?? 0)
                  : Math.min(matrix[x - 1]?.[y - 1] ?? 0, matrix[x]?.[y - 1] ?? 0, matrix[x - 1]?.[y] ?? 0) + 1;
            }
          }

          const distance = matrix[username1.length]?.[username2.length];
          if (distance !== undefined && distance <= 2) {
            similar.push({ distance, user1: firstUser.username, user2: secondUser.username });
          }
        }
      }

      res.json({ similar, totalComparisons: (users.length * (users.length - 1)) / 2 });
    }
  );
};
