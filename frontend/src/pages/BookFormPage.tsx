import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navbar } from '../components/layout/Navbar';
import { useBook, useCreateBook, useUpdateBook } from '../hooks/useBooks';

const bookSchema = z.object({
  titulo: z.string().min(1, 'El título es requerido'),
  autor: z.string().min(1, 'El autor es requerido'),
  editorial: z.string().min(1, 'La editorial es requerida'),
  precio: z.number().min(0, 'El precio debe ser mayor a 0'),
  genero: z.string().min(1, 'El género es requerido'),
  disponibilidad: z.boolean().optional(),
});

type BookFormData = z.infer<typeof bookSchema>;

export const BookFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const { data: book } = useBook(id!);
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookFormData>({
    resolver: zodResolver(bookSchema),
  });

  useEffect(() => {
    if (book) {
      reset({
        titulo: book.titulo,
        autor: book.autor,
        editorial: book.editorial,
        precio: book.precio,
        genero: book.genero,
        disponibilidad: book.disponibilidad,
      });
    }
  }, [book, reset]);

  const onSubmit = async (data: BookFormData) => {
    try {
      if (isEditMode) {
        await updateBook.mutateAsync({ id: id!, data });
        alert('Libro actualizado exitosamente');
      } else {
        await createBook.mutateAsync(data);
        alert('Libro creado exitosamente');
      }
      navigate('/');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al guardar el libro');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-6">
              {isEditMode ? 'Editar Libro' : 'Nuevo Libro'}
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label htmlFor="titulo" className="block text-sm font-medium text-gray-700">
                  Título *
                </label>
                <input
                  {...register('titulo')}
                  id="titulo"
                  type="text"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.titulo && (
                  <p className="mt-1 text-sm text-red-600">{errors.titulo.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="autor" className="block text-sm font-medium text-gray-700">
                  Autor *
                </label>
                <input
                  {...register('autor')}
                  id="autor"
                  type="text"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.autor && (
                  <p className="mt-1 text-sm text-red-600">{errors.autor.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="editorial" className="block text-sm font-medium text-gray-700">
                  Editorial *
                </label>
                <input
                  {...register('editorial')}
                  id="editorial"
                  type="text"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.editorial && (
                  <p className="mt-1 text-sm text-red-600">{errors.editorial.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="precio" className="block text-sm font-medium text-gray-700">
                  Precio *
                </label>
                <input
                  {...register('precio', { valueAsNumber: true })}
                  id="precio"
                  type="number"
                  step="0.01"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.precio && (
                  <p className="mt-1 text-sm text-red-600">{errors.precio.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="genero" className="block text-sm font-medium text-gray-700">
                  Género *
                </label>
                <input
                  {...register('genero')}
                  id="genero"
                  type="text"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.genero && (
                  <p className="mt-1 text-sm text-red-600">{errors.genero.message}</p>
                )}
              </div>

              <div className="flex items-center">
                <input
                  {...register('disponibilidad')}
                  id="disponibilidad"
                  type="checkbox"
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="disponibilidad" className="ml-2 block text-sm text-gray-900">
                  Disponible
                </label>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  {isEditMode ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
