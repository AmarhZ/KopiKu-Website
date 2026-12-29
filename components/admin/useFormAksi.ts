"use client";

import { useActionState, useEffect, useRef, useTransition, type FormEvent } from "react";

/**
 * Seperti <form action>, tetapi isian TIDAK dikosongkan saat server menolak (React 19 mengosongkan form setelah tiap aksi).
 * Dengan begitu pengguna tidak kehilangan ketikan ketika ada isian yang salah. `resetBerhasil` mengosongkan form hanya bila sukses.
 */
export interface HasilAksi {
  ok?: string;
  galat?: string;
}

export function useFormAksi(aksi: (prev: HasilAksi, f: FormData) => Promise<HasilAksi>, awal: HasilAksi = {}, resetBerhasil = false) {
  const [state, dispatch, pending] = useActionState(aksi, awal);
  const [, mulai] = useTransition();
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetBerhasil && state.ok) ref.current?.reset();
  }, [state, resetBerhasil]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    mulai(() => dispatch(data));
  };
  return { state, pending, ref, onSubmit };
}
