import { createContext, useContext, useState } from 'react';
import { api, setAuth, getUser, getToken } from './api.js';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getUser());
  const [token, setToken] = useState(getToken());

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setAuth(res.token, res.user);
    setToken(res.token);
    setUser(res.user);
  };
  const signup = async (email, password, name) => {
    const res = await api.signup({ email, password, name });
    setAuth(res.token, res.user);
    setToken(res.token);
    setUser(res.user);
  };
  const logout = () => {
    setAuth(null);
    setToken(null);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, token, login, signup, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);