package com.moviles.catalogo.app;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.moviles.catalogo.entities.Comunidad;
import com.moviles.catalogo.entities.EstadoVerificacion;
import com.moviles.catalogo.entities.Negocio;
import com.moviles.catalogo.entities.Producto;
import com.moviles.catalogo.repositories.NegocioRepository;
import com.moviles.catalogo.repositories.ProductoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class AppApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private NegocioRepository negocioRepository;

	@Autowired
	private ProductoRepository productoRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void servesMarketplacePage() throws Exception {
		mockMvc.perform(get("/index.html"))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("Buscar productos")))
			.andExpect(content().string(containsString("clear-search")))
			.andExpect(content().string(containsString(">Usuario</label>")))
			.andExpect(content().string(org.hamcrest.Matchers.not(
				containsString("Negocio o usuario administrador")
			)))
			.andExpect(content().string(containsString("product-detail-section")))
			.andExpect(content().string(containsString("Mi panel")))
			.andExpect(content().string(containsString("/images/evorez-logo.png")))
			.andExpect(content().string(containsString("/images/evorez-icon.png")));
	}

	@Test
	void exposesCategoriesForMarketplaceFilters() throws Exception {
		mockMvc.perform(get("/api/categorias"))
			.andExpect(status().isOk())
			.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
	}

	@Test
	void protectsProductCreation() throws Exception {
		mockMvc.perform(post("/api/productos/guardar")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"nombreProducto":"Producto","idCategoria":1,"precioProducto":10}
					"""))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void protectsCloudinaryImageUploads() throws Exception {
		mockMvc.perform(multipart("/api/productos/imagenes")
				.file("image", new byte[] {1, 2, 3}))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void protectsBusinessLogoUploads() throws Exception {
		mockMvc.perform(multipart("/api/negocios/logo")
				.file("image", new byte[] {1, 2, 3}))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void requiresGoogleMapsEmbedUrlWhenRegisteringBusiness() throws Exception {
		mockMvc.perform(post("/api/negocios/guardar")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "nombreNegocio":"Tienda prueba",
					  "passwordNegocio":"secreto123"
					}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(content().string(containsString("mapaEmbedUrl")));
	}

	@Test
	void rejectsNonGoogleMapUrlsWhenRegisteringBusiness() throws Exception {
		mockMvc.perform(post("/api/negocios/guardar")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "nombreNegocio":"Tienda prueba",
					  "passwordNegocio":"secreto123",
					  "mapaEmbedUrl":"https://example.com/iframe"
					}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(content().string(containsString("mapaEmbedUrl")));
	}

	@Test
	void registersBusinessWithLongGoogleMapsEmbedUrl() throws Exception {
		mockMvc.perform(post("/api/negocios/guardar")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "nombreNegocio":"Macasa Guamuchil",
					  "comunidad":"GUAMUCHIL",
					  "passwordNegocio":"secreto123",
					  "mapaEmbedUrl":"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3602.222381592912!2d-108.08429!3d25.4642488!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x86bb87de765894bd%3A0x42290b47288e1f09!2sMateriales%20de%20Construcci%C3%B3n%20Macasa%20Guam%C3%BAchil!5e0!3m2!1ses-419!2smx!4v1795751824209!5m2!1ses-419!2smx"
					}
					"""))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("mapaEmbedUrl")))
			.andExpect(jsonPath("$.comunidad").value("GUAMUCHIL"))
			.andExpect(jsonPath("$.verificado").value(false));
	}

	@Test
	void pendingBusinessCannotSignInUntilApproved() throws Exception {
		mockMvc.perform(post("/api/negocios/guardar")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "nombreNegocio":"Pendiente pruebas",
					  "comunidad":"MOCORITO",
					  "passwordNegocio":"secreto123",
					  "mapaEmbedUrl":"https://www.google.com/maps/embed?pb=test"
					}
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.comunidad").value("MOCORITO"))
			.andExpect(jsonPath("$.verificado").value(false));

		mockMvc.perform(post("/api/negocios/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"nombreNegocio":"Pendiente pruebas","passwordNegocio":"secreto123"}
					"""))
			.andExpect(status().isForbidden())
			.andExpect(content().string(containsString("pendiente de aprobación")));
	}

	@Test
	void administratorCanReviewBusinessesUsingConfiguredLogin() throws Exception {
		MvcResult loginResult = mockMvc.perform(post("/api/negocios/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"nombreNegocio":"admin-test","passwordNegocio":"clave-admin-pruebas"}
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.rol").value("ADMIN"))
			.andReturn();
		String token = JsonPath.read(loginResult.getResponse().getContentAsString(), "$.token");

		mockMvc.perform(get("/api/admin/negocios"))
			.andExpect(status().isUnauthorized());
		mockMvc.perform(get("/api/admin/negocios")
				.header("Authorization", "Bearer " + token))
			.andExpect(status().isOk())
			.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
	}

	@Test
	void approvingBusinessEnablesSellerLogin() throws Exception {
		MvcResult registration = mockMvc.perform(post("/api/negocios/guardar")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "nombreNegocio":"Aprobación pruebas",
					  "comunidad":"ANGOSTURA",
					  "passwordNegocio":"secreto123",
					  "mapaEmbedUrl":"https://www.google.com/maps/embed?pb=test"
					}
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.verificado").value(false))
			.andReturn();
		Number businessId = JsonPath.read(
			registration.getResponse().getContentAsString(),
			"$.idNegocio"
		);
		MvcResult adminLogin = mockMvc.perform(post("/api/negocios/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"nombreNegocio":"admin-test","passwordNegocio":"clave-admin-pruebas"}
					"""))
			.andExpect(status().isOk())
			.andReturn();
		String adminToken = JsonPath.read(adminLogin.getResponse().getContentAsString(), "$.token");

		mockMvc.perform(put("/api/admin/negocios/{id}/verificacion", businessId)
				.header("Authorization", "Bearer " + adminToken)
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"estadoVerificacion":"VERIFICADO"}
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.verificado").value(true));

		mockMvc.perform(post("/api/negocios/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"nombreNegocio":"Aprobación pruebas","passwordNegocio":"secreto123"}
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.rol").value("NEGOCIO"))
			.andExpect(jsonPath("$.negocio.verificado").value(true));
	}

	@Test
	void publicCatalogHidesProductsFromUnverifiedBusinesses() throws Exception {
		Negocio pending = new Negocio();
		pending.setNombreNegocio("Negocio oculto de prueba");
		pending.setComunidad(Comunidad.GUAMUCHIL);
		pending.setEstadoVerificacion(EstadoVerificacion.PENDIENTE);
		pending = negocioRepository.save(pending);
		Producto pendingProduct = new Producto();
		pendingProduct.setNombreProducto("Producto no publicado de prueba");
		pendingProduct.setNegocio(pending);
		pendingProduct = productoRepository.save(pendingProduct);

		Negocio verified = new Negocio();
		verified.setNombreNegocio("Negocio visible de prueba");
		verified.setComunidad(Comunidad.ANGOSTURA);
		verified.setEstadoVerificacion(EstadoVerificacion.VERIFICADO);
		verified = negocioRepository.save(verified);
		Producto verifiedProduct = new Producto();
		verifiedProduct.setNombreProducto("Producto publicado de prueba");
		verifiedProduct.setNegocio(verified);
		productoRepository.save(verifiedProduct);

		mockMvc.perform(get("/api/productos"))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("Producto publicado de prueba")))
			.andExpect(content().string(org.hamcrest.Matchers.not(
				containsString("Producto no publicado de prueba")
			)));
		mockMvc.perform(get("/api/productos/{id}", pendingProduct.getIdProducto()))
			.andExpect(status().isNotFound());
		mockMvc.perform(get("/api/productos/negocio/{idNegocio}", pending.getIdNegocio()))
			.andExpect(status().isOk())
			.andExpect(content().string("[]"));
		mockMvc.perform(get("/api/productos/buscar").param("query", "Producto no publicado de prueba"))
			.andExpect(status().isOk())
			.andExpect(content().string("[]"));
		mockMvc.perform(get("/api/productos/buscar").param("query", "Producto publicado de prueba"))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("Producto publicado de prueba")));
	}

	@Test
	void publicCatalogReturnsNewestProductsFirst() throws Exception {
		Negocio verified = new Negocio();
		verified.setNombreNegocio("Orden reciente pruebas");
		verified.setComunidad(Comunidad.MOCORITO);
		verified.setEstadoVerificacion(EstadoVerificacion.VERIFICADO);
		verified = negocioRepository.save(verified);

		Producto older = new Producto();
		older.setNombreProducto("Producto más antiguo de orden");
		older.setNegocio(verified);
		productoRepository.save(older);

		Producto newer = new Producto();
		newer.setNombreProducto("Producto más reciente de orden");
		newer.setNegocio(verified);
		productoRepository.save(newer);

		mockMvc.perform(get("/api/productos"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[0].nombreProducto").value("Producto más reciente de orden"))
			.andExpect(jsonPath("$[1].nombreProducto").value("Producto más antiguo de orden"));
	}
}
