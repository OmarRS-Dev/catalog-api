package com.moviles.catalogo.app;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AppApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void servesMarketplacePage() throws Exception {
		mockMvc.perform(get("/index.html"))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("Buscar productos")))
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
					  "passwordNegocio":"secreto123",
					  "mapaEmbedUrl":"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3602.222381592912!2d-108.08429!3d25.4642488!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x86bb87de765894bd%3A0x42290b47288e1f09!2sMateriales%20de%20Construcci%C3%B3n%20Macasa%20Guam%C3%BAchil!5e0!3m2!1ses-419!2smx!4v1795751824209!5m2!1ses-419!2smx"
					}
					"""))
			.andExpect(status().isOk())
			.andExpect(content().string(containsString("mapaEmbedUrl")));
	}
}
