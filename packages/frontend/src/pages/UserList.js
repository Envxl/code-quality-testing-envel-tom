import { useCallback, useEffect, useMemo, useState } from 'react';

import { getUsers } from '../services/api';

const FORM_INPUT =
  'min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-[3px] focus:ring-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-950';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [joinedFilter, setJoinedFilter] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUsers();
        const processedUsers = data.map((user) => ({
          ...user,
          fullName: `${user.firstname} ${user.lastname}`,
          initials: `${user.firstname.charAt(0)}${user.lastname.charAt(0)}`,
          joinedCategory: (() => {
            const created = new Date(user.created_at);
            const now = new Date();
            const diffTime = Math.abs(now - created);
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
    fetchUsers();
  }, []);

  const searchUsers = useCallback((user, term) => {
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
            return true * option.weight;
          }

          const matrix = Array.from({ length: normalizedFieldWord.length + 1 }, () =>
            Array.from({ length: normalizedSearchWord.length + 1 }, () => null)
          );

          for (let index = 0; index <= normalizedFieldWord.length; index++) {
            matrix[index][0] = index;
          }
          for (let index = 0; index <= normalizedSearchWord.length; index++) {
            matrix[0][index] = index;
          }

          for (let index = 1; index <= normalizedFieldWord.length; index++) {
            for (let index_ = 1; index_ <= normalizedSearchWord.length; index_++) {
              const cost = normalizedFieldWord[index - 1] === normalizedSearchWord[index_ - 1] ? 0 : 1;
              matrix[index][index_] = Math.min(
                matrix[index - 1][index_] + 1,
                matrix[index][index_ - 1] + 1,
                matrix[index - 1][index_ - 1] + cost
              );
            }
          }

          const maxLength = Math.max(normalizedFieldWord.length, normalizedSearchWord.length);
          const threshold = Math.floor(maxLength * 0.3);
          return matrix[normalizedFieldWord.length][normalizedSearchWord.length] <= threshold;
        });
      });
    });
  }, []);

  const sortUsers = useCallback(
    (a, b) => {
      let compareValueA, compareValueB;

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
          compareValueA = a[sortField];
          compareValueB = b[sortField];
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
          const diffTime = Math.abs(now - userDate);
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
      .toSorted(sortUsers);
  }, [users, searchTerm, joinedFilter, searchUsers, sortUsers]);

  return (
    <div>
      <h2 className="mb-6">Users</h2>

      <div
        className="
        mb-6 flex flex-col gap-3
        md:flex-row md:items-center
      "
      >
        <input
          className={`
            ${FORM_INPUT}
            w-full
            md:flex-1
          `}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search users..."
          type="text"
          value={searchTerm}
        />

        <select
          className={`
            ${FORM_INPUT}
            w-full
            md:w-auto
          `}
          onChange={(e) => setJoinedFilter(e.target.value)}
          value={joinedFilter}
        >
          <option value="">All Users</option>
          <option value="week">Joined this week</option>
          <option value="month">Joined this month</option>
          <option value="older">Joined earlier</option>
        </select>

        <select
          className={`
            ${FORM_INPUT}
            w-full
            md:w-auto
          `}
          onChange={(e) => setSortField(e.target.value)}
          value={sortField}
        >
          <option value="name">Sort by Name</option>
          <option value="username">Sort by Username</option>
          <option value="joined">Sort by Join Date</option>
        </select>

        <button
          aria-label={sortDirection === 'asc' ? 'Sort ascending' : 'Sort descending'}
          className="
            inline-flex min-h-11 min-w-11 cursor-pointer items-center
            justify-center rounded-lg border border-slate-300 bg-white px-3 py-2
            text-base font-medium text-slate-700 transition-colors
            hover:bg-slate-50
            dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200
            dark:hover:bg-slate-800
          "
          onClick={() => setSortDirection((previous) => (previous === 'asc' ? 'desc' : 'asc'))}
          type="button"
        >
          {sortDirection === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      {error && (
        <div
          className="
          mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm
          text-red-600
          dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400
        "
        >
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {filteredUsers.map((user) => (
          <div
            className="
              flex flex-wrap items-center justify-between gap-3 rounded-xl
              border border-slate-200 bg-white p-4 shadow-sm transition-colors
              dark:border-slate-800 dark:bg-slate-900
              sm:p-5
            "
            key={user.id}
          >
            <div>
              <h3 className="mb-1">
                {user.firstname} {user.lastname}
              </h3>
              <p
                className="
                mb-0 text-sm text-slate-600
                dark:text-slate-400
              "
              >
                @{user.username}
              </p>
            </div>
            <div
              className="
              rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium
              text-blue-700
              dark:bg-blue-950/60 dark:text-blue-300
            "
            >
              Joined: {new Date(user.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && <p className="px-4 py-8 text-center">No users found matching your criteria</p>}
    </div>
  );
};

export default UserList;
