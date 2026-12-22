import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';

import { getUsers } from '../services/api';
import type { User } from '../types';

type SortField = 'name' | 'username' | 'joined';
interface UserView extends User {
  fullName: string;
  initials: string;
  joinedCategory: 'new' | 'recent' | 'old';
  joinedDate: Date;
  searchableText: string;
}

const UserList = () => {
  const [users, setUsers] = useState<UserView[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [joinedFilter, setJoinedFilter] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState('asc');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUsers();
        const processedUsers: UserView[] = data.map((user) => ({
          ...user,
          fullName: `${user.firstname} ${user.lastname}`,
          initials: `${user.firstname.charAt(0)}${user.lastname.charAt(0)}`,
          joinedCategory: (() => {
            const created = new Date(user.created_at);
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - created.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays < 7 ? 'new' : diffDays < 30 ? 'recent' : 'old';
          })(),
          joinedDate: new Date(user.created_at),
          searchableText: `${user.firstname.toLowerCase()} ${user.lastname.toLowerCase()} ${user.username.toLowerCase()}`
        }));
        setUsers(processedUsers);
      } catch (error_) {
        setError('Failed to load users');
        console.error(error_);
      }
    };
    void fetchUsers();
  }, []);

  const searchUsers = useCallback((user: UserView, term: string): boolean => {
    if (!term) return true;

    const searchWords = term.toLowerCase().split(' ');

    const searchFields = [
      user.searchableText,
      user.fullName.toLowerCase(),
      user.initials.toLowerCase(),
      new Date(user.created_at).toLocaleDateString()
    ];

    return searchWords.every((word) => {
      const searchOptions = searchFields.map((field) => ({
        field,
        weight: field === user.searchableText ? 2 : 1
      }));

      return searchOptions.some((option) => {
        const words = option.field.split(' ');
        return words.some((fieldWord) => {
          const normalizedFieldWord = fieldWord.trim().toLowerCase();
          const normalizedSearchWord = word.trim().toLowerCase();

          if (normalizedFieldWord.includes(normalizedSearchWord)) {
            return option.weight > 0;
          }

          const matrix: number[][] = Array.from({ length: normalizedFieldWord.length + 1 }, () =>
            Array<number>(normalizedSearchWord.length + 1).fill(0)
          );

          for (let index = 0; index <= normalizedFieldWord.length; index++) {
            matrix[index]![0] = index;
          }
          for (let index = 0; index <= normalizedSearchWord.length; index++) {
            matrix[0]![index] = index;
          }

          for (let index = 1; index <= normalizedFieldWord.length; index++) {
            for (let index_ = 1; index_ <= normalizedSearchWord.length; index_++) {
              const cost = normalizedFieldWord[index - 1] === normalizedSearchWord[index_ - 1] ? 0 : 1;
              matrix[index]![index_] = Math.min(
                matrix[index - 1]![index_]! + 1,
                matrix[index]![index_ - 1]! + 1,
                matrix[index - 1]![index_ - 1]! + cost
              );
            }
          }

          const maxLength = Math.max(normalizedFieldWord.length, normalizedSearchWord.length);
          const threshold = Math.floor(maxLength * 0.3);
          return matrix[normalizedFieldWord.length]![normalizedSearchWord.length]! <= threshold;
        });
      });
    });
  }, []);

  const sortUsers = useCallback(
    (a: UserView, b: UserView): number => {
      let compareValueA: string | number;
      let compareValueB: string | number;

      switch (sortField) {
        case 'joined': {
          compareValueA = new Date(a.created_at).getTime();
          compareValueB = new Date(b.created_at).getTime();
          break;
        }
        case 'name': {
          compareValueA = `${a.firstname}${a.lastname}`.toLowerCase();
          compareValueB = `${b.firstname}${b.lastname}`.toLowerCase();
          break;
        }
        case 'username': {
          compareValueA = a.username.toLowerCase();
          compareValueB = b.username.toLowerCase();
          break;
        }
        default: {
          compareValueA = a.username;
          compareValueB = b.username;
        }
      }

      if (sortDirection === 'asc') {
        return compareValueA < compareValueB ? -1 : compareValueA > compareValueB ? 1 : 0;
      }
      return compareValueB < compareValueA ? -1 : compareValueB > compareValueA ? 1 : 0;
    },
    [sortField, sortDirection]
  );

  const filteredUsers = useMemo(() => {
    return users
      .filter((user) => {
        const searchMatch = searchUsers(user, searchTerm);

        let isJoinedMatch = true;
        if (joinedFilter) {
          const now = new Date();
          const userDate = new Date(user.created_at);
          const diffTime = Math.abs(now.getTime() - userDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          switch (joinedFilter) {
            case 'month': {
              isJoinedMatch = diffDays <= 30 && user.joinedCategory === 'recent';
              break;
            }
            case 'older': {
              isJoinedMatch = diffDays > 30 && user.joinedCategory === 'old';
              break;
            }
            case 'week': {
              isJoinedMatch = diffDays <= 7 && user.joinedCategory === 'new';
              break;
            }
            default: {
              isJoinedMatch = true;
            }
          }
        }

        return searchMatch && isJoinedMatch;
      })
      .sort(sortUsers);
  }, [users, searchTerm, joinedFilter, searchUsers, sortUsers]);

  return (
    <div className="space-y-5">
      <h2>Users</h2>

      <div
        className="
          grid gap-3
          sm:grid-cols-2
          lg:grid-cols-4
        "
      >
        <input
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          placeholder="Search users..."
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          type="text"
          value={searchTerm}
        />

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setJoinedFilter(e.target.value)}
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          value={joinedFilter}
        >
          <option value="">All Users</option>
          <option value="week">Joined this week</option>
          <option value="month">Joined this month</option>
          <option value="older">Joined earlier</option>
        </select>

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSortField(e.target.value as SortField)}
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-900
            outline-none
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
          "
          value={sortField}
        >
          <option value="name">Sort by Name</option>
          <option value="username">Sort by Username</option>
          <option value="joined">Sort by Join Date</option>
        </select>

        <button
          onClick={() => setSortDirection((previous) => (previous === 'asc' ? 'desc' : 'asc'))}
          className="
            rounded border border-slate-300 bg-white px-3 py-2 text-slate-700
            transition
            hover:bg-slate-50
            dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100
            dark:hover:bg-slate-700
          "
        >
          {sortDirection === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      {error && (
        <div
          className="
            rounded bg-red-50 p-3 text-red-700
            dark:bg-red-950 dark:text-red-200
          "
        >
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className="
              flex flex-col gap-3 rounded-lg border border-slate-200 bg-white
              p-4 shadow-sm
              dark:border-slate-700 dark:bg-slate-900
              sm:flex-row sm:items-center sm:justify-between
            "
          >
            <div>
              <h3>
                {user.firstname} {user.lastname}
              </h3>
              <p
                className="
                  text-slate-600
                  dark:text-slate-300
                "
              >
                @{user.username}
              </p>
            </div>
            <div
              className="
                rounded bg-blue-50 px-3 py-2 text-sm text-blue-800
                dark:bg-blue-950 dark:text-blue-200
              "
            >
              Joined: {new Date(user.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <p
          className="
            text-center text-slate-600
            dark:text-slate-300
          "
        >
          No users found matching your criteria
        </p>
      )}
    </div>
  );
};

export default UserList;
