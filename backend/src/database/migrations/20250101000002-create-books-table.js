module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('books', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      titulo: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      autor: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      editorial: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      precio: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      disponibilidad: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      genero: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      imagen_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Índices para optimizar consultas frecuentes
    await queryInterface.addIndex('books', ['titulo']);
    await queryInterface.addIndex('books', ['autor']);
    await queryInterface.addIndex('books', ['editorial']);
    await queryInterface.addIndex('books', ['genero']);
    await queryInterface.addIndex('books', ['deletedAt']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('books');
  },
};
