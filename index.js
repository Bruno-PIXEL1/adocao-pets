import express from "express";
import cookieParser from "cookie-parser";
import session from "express-session";

const host = "0.0.0.0";
const porta = process.env.PORT || 3000;

const server = express();

let listaInteressados = [];
let listaPets = [];
let listaAdocoes = [];

server.use(express.urlencoded({ extended: true }));
server.use(cookieParser());

server.use(session({
    secret: "petSecret",
    resave: true,
    saveUninitialized: true,
    cookie: {
        maxAge: 1000 * 60 * 30
    }
}));

function verificarLogin(req, res, next) {
    if (req.session.logado) {
        next();
    } else {
        res.redirect("/login");
    }
}

function menu() {
    return `
    <nav style="background:#198754;padding:10px">
        <a href="/" style="color:white;margin-right:10px">Menu</a>
        <a href="/cadastrar-interessado" style="color:white;margin-right:10px">Interessados</a>
        <a href="/cadastrar-pet" style="color:white;margin-right:10px">Pets</a>
        <a href="/adotar-pet" style="color:white;margin-right:10px">Adotar</a>
        <a href="/logout" style="color:white">Logout</a>
    </nav>
    `;
}

server.get("/login", (req, res) => {
    res.write(`
    <html><body>
        <h2>Login</h2>
        <form method="post">
            Usuário: <input name="usuario"><br>
            Senha: <input type="password" name="senha"><br><br>
            <button>Entrar</button>
        </form>
        <p>Usuário: admin | Senha: admin</p>
    </body></html>
    `);
    res.end();
});

server.post("/login", (req, res) => {
    const { usuario, senha } = req.body;

    if (usuario === "admin" && senha === "admin") {
        req.session.logado = true;
        res.redirect("/");
    } else {
        res.redirect("/login");
    }
});

server.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});

server.get("/", verificarLogin, (req, res) => {
    const ultimo = req.cookies.ultimoAcesso;
    const agora = new Date().toLocaleString();
    res.cookie("ultimoAcesso", agora);

    res.write(`
    <html><body>
        ${menu()}
        <p>Último acesso: ${ultimo || "Primeiro acesso"}</p>
        <h3>Bem-vindo ao Sistema de Adoção de Pets</h3>
    </body></html>
    `);
    res.end();
});

server.get("/cadastrar-interessado", verificarLogin, (req, res) => {
    res.write(`
    <html><body>
        ${menu()}
        <h3>Cadastrar Interessado</h3>
        <form method="post">
            Nome: <input name="nome"><br>
            Email: <input name="email"><br>
            Telefone: <input name="telefone"><br><br>
            <button>Cadastrar</button>
        </form>
        <h4>Interessados</h4>
        <ul>
    `);

    for (let i of listaInteressados) {
        res.write(`<li>${i.nome} - ${i.email} - ${i.telefone}</li>`);
    }

    res.write(`
        </ul>
    </body></html>
    `);
    res.end();
});

server.post("/cadastrar-interessado", verificarLogin, (req, res) => {
    const { nome, email, telefone } = req.body;

    if (nome && email && telefone) {
        listaInteressados.push({ nome, email, telefone });
    }

    res.redirect("/cadastrar-interessado");
});

server.get("/cadastrar-pet", verificarLogin, (req, res) => {
    res.write(`
    <html><body>
        ${menu()}
        <h3>Cadastrar Pet</h3>
        <form method="post">
            Nome: <input name="nome"><br>
            Raça: <input name="raca"><br>
            Idade: <input name="idade"><br><br>
            <button>Cadastrar</button>
        </form>
        <h4>Pets</h4>
        <ul>
    `);

    for (let p of listaPets) {
        res.write(`<li>${p.nome} - ${p.raca} - ${p.idade} anos</li>`);
    }

    res.write(`
        </ul>
    </body></html>
    `);
    res.end();
});

server.post("/cadastrar-pet", verificarLogin, (req, res) => {
    const { nome, raca, idade } = req.body;

    if (nome && raca && idade) {
        listaPets.push({ nome, raca, idade });
    }

    res.redirect("/cadastrar-pet");
});

server.get("/adotar-pet", verificarLogin, (req, res) => {
    res.write(`
    <html><body>
        ${menu()}
        <h3>Desejo de Adoção</h3>
        <form method="post">
            Interessado:
            <select name="interessado">
                <option value="">Selecione</option>
    `);

    for (let i of listaInteressados) {
        res.write(`<option value="${i.nome}">${i.nome}</option>`);
    }

    res.write(`
            </select><br><br>
            Pet:
            <select name="pet">
                <option value="">Selecione</option>
    `);

    for (let p of listaPets) {
        res.write(`<option value="${p.nome}">${p.nome}</option>`);
    }

    res.write(`
            </select><br><br>
            <button>Registrar</button>
        </form>
        <h4>Registros</h4>
        <ul>
    `);

    for (let a of listaAdocoes) {
        res.write(`<li>${a.interessado} adotou ${a.pet} em ${a.data}</li>`);
    }

    res.write(`
        </ul>
    </body></html>
    `);
    res.end();
});

server.post("/adotar-pet", verificarLogin, (req, res) => {
    const { interessado, pet } = req.body;

    if (interessado && pet) {
        listaAdocoes.push({
            interessado,
            pet,
            data: new Date().toLocaleString()
        });
    }

    res.redirect("/adotar-pet");
});

server.listen(porta, host, () => {
    console.log("Servidor rodando");
});
