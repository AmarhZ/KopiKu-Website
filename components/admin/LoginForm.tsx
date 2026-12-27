"use client";

import { useActionState } from "react";
import { masuk, type StatusMasuk } from "@/app/admin/actions";

export function LoginForm() {
  const [s, aksi, jalan] = useActionState<StatusMasuk, FormData>(masuk, {});
  return (
    <form action={aksi}>
      <label htmlFor="sandi">Kata sandi admin</label>
      <input id="sandi" name="sandi" type="password" autoComplete="current-password" required autoFocus />
      {s.galat && <p className="adm-err" role="alert">{s.galat}</p>}
      <button className="btn" type="submit" disabled={jalan}>{jalan ? "Memeriksa..." : "Masuk"}</button>
    </form>
  );
}
