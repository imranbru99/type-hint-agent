export function WordFields({
  word,
  owners,
  showOwner,
}: {
  word?: { id: string; spelling: string; respelling: string; gloss: string; ownerId: string };
  owners?: Array<{ id: string; name: string; email: string }>;
  showOwner: boolean;
}) {
  return (
    <>
      {word ? <input type="hidden" name="id" value={word.id} /> : null}
      <label htmlFor="spelling">
        Word
        <input id="spelling" name="spelling" defaultValue={word?.spelling || ""} autoComplete="off" required maxLength={80} />
      </label>
      <label htmlFor="respelling">
        Stored respelling
        <input
          id="respelling"
          name="respelling"
          defaultValue={word?.respelling || ""}
          autoComplete="off"
          spellCheck={false}
          required
          maxLength={80}
        />
      </label>
      <label htmlFor="gloss">
        Gloss
        <input id="gloss" name="gloss" defaultValue={word?.gloss || ""} maxLength={180} />
      </label>
      {showOwner && owners ? (
        <label htmlFor="ownerId">
          Learner
          <select id="ownerId" name="ownerId" defaultValue={word?.ownerId || owners[0]?.id || ""}>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </>
  );
}
