// Freebuff Sites: statik oyun çıktısını (dist/) sunar.
// Oyun tamamen istemci tarafında çalışır; sunucuda API yoktur.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
