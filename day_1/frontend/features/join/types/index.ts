export type JoinInput = {
  join_code: string;
  nickname: string;
};

export type JoinErrors = {
  code?: string;
  nickname?: string;
  form?: string;
};
