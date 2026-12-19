export function validNote(note: unknown): note is string {
  return (
    typeof note === "string" &&
    !!note.trim() &&
    note.length <= 360 &&
    !/[\u0000-\u0009\u000b-\u001f\u007f]|https?:|www\.|房号|房间号|住在\s*\d+|\d+\s*(?:号房|房间|室)|room\s*(?:number|#|no\.?|\d)|电话|微信号|我的名字|我叫|my name is/i.test(
      note,
    )
  );
}