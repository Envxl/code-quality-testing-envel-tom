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
    <div style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px' }}>Users</h2>

      <div
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px'
        }}
      >
        <input
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          placeholder="Search users..."
          style={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            flex: 1,
            padding: '8px'
          }}
          type="text"
          value={searchTerm}
        />

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setJoinedFilter(e.target.value)}
          style={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '8px'
          }}
          value={joinedFilter}
        >
          <option value="">All Users</option>
          <option value="week">Joined this week</option>
          <option value="month">Joined this month</option>
          <option value="older">Joined earlier</option>
        </select>

        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSortField(e.target.value as SortField)}
          style={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '8px'
          }}
          value={sortField}
        >
          <option value="name">Sort by Name</option>
          <option value="username">Sort by Username</option>
          <option value="joined">Sort by Join Date</option>
        </select>

        <button
          onClick={() => setSortDirection((previous) => (previous === 'asc' ? 'desc' : 'asc'))}
          style={{
            backgroundColor: 'white',
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: '8px'
          }}
        >
          {sortDirection === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      {error && (
        <div
          style={{
            backgroundColor: '#ffebee',
            borderRadius: '4px',
            color: 'red',
            marginBottom: '20px',
            padding: '10px'
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gap: '15px'
        }}
      >
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            style={{
              alignItems: 'center',
              backgroundColor: 'white',
              border: '1px solid #ddd',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              padding: '15px'
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 5px 0' }}>
                {user.firstname} {user.lastname}
              </h3>
              <p style={{ color: '#666', margin: '0' }}>@{user.username}</p>
            </div>
            <div
              style={{
                backgroundColor: '#e3f2fd',
                borderRadius: '4px',
                fontSize: '0.9em',
                padding: '5px 10px'
              }}
            >
              Joined: {new Date(user.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <p style={{ color: '#666', textAlign: 'center' }}>No users found matching your criteria</p>
      )}
    </div>
  );
};

export default UserList;
